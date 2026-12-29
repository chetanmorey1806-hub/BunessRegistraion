import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

import publicRoutes from './routes/public.js';
import authRoutes from './routes/auth.js';
import passwordRoutes from './routes/password.js';
import partnerRoutes from './routes/partner.js';
import adminRoutes from './routes/admin.js';
import whatsappRoutes from './routes/whatsapp.js';
import customerRoutes from './routes/customer.js';
import { razorpayWebhook } from './routes/payments.js';
import { ensureDefaultAdmin } from './utils/ensureAdmin.js';
import { migrate } from './utils/migrate.js';
import { IMAGE_DIR } from './utils/upload.js';
import { pool } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(cors({ origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(','), credentials: true }));
// Razorpay webhook needs the raw body to check its signature, so it comes before the JSON parser.
app.post('/api/payments/razorpay-webhook', express.raw({ type: 'application/json', limit: '256kb' }), razorpayWebhook);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/auth', passwordRoutes);
app.use('/api/partner', partnerRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/admin/whatsapp', whatsappRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/images', express.static(IMAGE_DIR, {
  index: false, maxAge: '30d', immutable: true, setHeaders: (res) => res.set('Cross-Origin-Resource-Policy', 'cross-origin'),
}));
app.use('/api', publicRoutes);
app.use('/api', (_req, res) => res.status(404).json({ message: 'Not found.' }));

// In production, serve the built React app from ../client/dist
const clientDist = path.resolve(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: err.code === 'LIMIT_FILE_SIZE' ? (err.field === 'image' ? 'The photo must be under 5 MB.' : 'Each file must be under 10 MB.') : err.message });
  }
  if (err.status) return res.status(err.status).json({ message: err.message });
  if (err.message?.startsWith('Only PDF')) return res.status(400).json({ message: err.message });
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'This record already exists.' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

const PORT = Number(process.env.PORT || 5000);

try {
  await pool.query('SELECT 1');
  await migrate();
  await ensureDefaultAdmin();
} catch (err) {
  console.error(`✖ Database connection failed: ${err.message}`);
  console.error('  Check DB_* values in server/.env and run "npm run db:init".');
}

app.listen(PORT, () => console.log(`RegisterNow API running on http://localhost:${PORT}`));

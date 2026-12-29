import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = path.resolve(__dirname, '..', '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED = new Set(['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.doc', '.docx', '.xls', '.xlsx', '.csv', '.zip']);

export const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED.has(path.extname(file.originalname).toLowerCase())) cb(null, true);
    else cb(new Error('Only PDF, images, Word, Excel, CSV or ZIP files are allowed.'));
  },
});

// Photos for the public website (team, reviews, slides). Kept apart from private documents.
export const IMAGE_DIR = path.join(UPLOAD_DIR, 'public');
fs.mkdirSync(IMAGE_DIR, { recursive: true });
const IMAGE_TYPES = new Set(['.jpg', '.jpeg', '.png', '.webp']);

export const uploadImage = multer({
  storage: multer.diskStorage({
    destination: IMAGE_DIR,
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (IMAGE_TYPES.has(path.extname(file.originalname).toLowerCase())) cb(null, true);
    else cb(Object.assign(new Error('Only JPG, PNG or WebP photos are allowed.'), { status: 400 }));
  },
});

/** The file's own name. Multer reads names as latin1, which breaks Marathi / Hindi file names. */
export const displayName = (file) => Buffer.from(file.originalname, 'latin1').toString('utf8').slice(0, 250);

export function deleteStoredFile(storedName) {
  fs.rm(path.join(UPLOAD_DIR, path.basename(storedName)), { force: true }, (err) => err && console.error('[upload] delete failed:', err.message));
}

export function sendStoredFile(res, doc) {
  const filePath = path.join(UPLOAD_DIR, path.basename(doc.stored_name));
  if (!fs.existsSync(filePath)) return res.status(404).json({ message: 'File not found on server.' });
  res.download(filePath, doc.original_name);
}

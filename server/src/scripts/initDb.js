// Creates the database (if missing), applies schema.sql and seeds the default admin.
// Usage: npm run db:init
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { ensureDefaultAdmin } from '../utils/ensureAdmin.js';
import { migrate } from '../utils/migrate.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbName = process.env.DB_NAME || 'registernow';

if (!/^[A-Za-z0-9_]+$/.test(dbName)) {
  console.error('DB_NAME may only contain letters, numbers and underscores.');
  process.exit(1);
}

const conn = await mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true,
});

try {
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await conn.query(`USE \`${dbName}\``);
  const schema = fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8');
  await conn.query(schema);
  console.log(`✔ Database "${dbName}" is ready (tables created, services & content seeded).`);
} finally {
  await conn.end();
}

await migrate();
await ensureDefaultAdmin();
process.exit(0);

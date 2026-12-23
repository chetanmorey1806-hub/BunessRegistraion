import bcrypt from 'bcryptjs';
import { q, one } from '../db.js';

export async function ensureDefaultAdmin() {
  const existing = await one('SELECT id FROM admins LIMIT 1');
  if (existing) return;
  const email = process.env.ADMIN_EMAIL || 'admin@registernow.in';
  const password = process.env.ADMIN_PASSWORD || 'Admin@123';
  const hash = await bcrypt.hash(password, 10);
  await q('INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)', [
    process.env.ADMIN_NAME || 'RegisterNow Admin',
    email,
    hash,
  ]);
  console.log(`✔ Default admin created: ${email} (change the password after first login)`);
}

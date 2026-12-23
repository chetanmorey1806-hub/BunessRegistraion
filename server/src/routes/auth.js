import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { q, one } from '../db.js';
import { ah, required, HttpError } from '../utils/validate.js';
import { signToken, requireAuth } from '../middleware/auth.js';

const router = Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, message: { message: 'Too many login attempts. Please try again later.' } });

router.post('/admin/login', loginLimiter, ah(async (req, res) => {
  required(req.body, { email: 'Email', password: 'Password' });
  const admin = await one('SELECT * FROM admins WHERE email = ?', [String(req.body.email).trim().toLowerCase()]);
  if (!admin || !(await bcrypt.compare(String(req.body.password), admin.password_hash))) {
    throw new HttpError(401, 'Invalid email or password.');
  }
  const user = { id: admin.id, role: 'admin', name: admin.name, email: admin.email };
  res.json({ token: signToken(user), user });
}));

router.post('/partner/login', loginLimiter, ah(async (req, res) => {
  required(req.body, { email: 'Email', password: 'Password' });
  const p = await one('SELECT * FROM partners WHERE email = ?', [String(req.body.email).trim().toLowerCase()]);
  if (!p || !(await bcrypt.compare(String(req.body.password), p.password_hash))) {
    throw new HttpError(401, 'Invalid email or password.');
  }
  if (p.status === 'pending') throw new HttpError(403, 'Your application is under review. You can log in once it is approved.');
  if (p.status !== 'approved') throw new HttpError(403, 'Your partner account is not active. Please contact RegisterNow.');
  const user = { id: p.id, role: 'partner', type: p.type, name: p.name, email: p.email };
  res.json({ token: signToken(user), user });
}));

router.get('/me', requireAuth(), ah(async (req, res) => {
  res.json({ user: req.user });
}));

router.put('/admin/password', requireAuth('admin'), ah(async (req, res) => {
  required(req.body, { current_password: 'Current password', new_password: 'New password' });
  if (String(req.body.new_password).length < 6) throw new HttpError(400, 'New password must be at least 6 characters.');
  const admin = await one('SELECT * FROM admins WHERE id = ?', [req.user.id]);
  if (!admin || !(await bcrypt.compare(String(req.body.current_password), admin.password_hash))) {
    throw new HttpError(400, 'Current password is incorrect.');
  }
  await q('UPDATE admins SET password_hash = ? WHERE id = ?', [await bcrypt.hash(String(req.body.new_password), 10), admin.id]);
  res.json({ message: 'Password updated.' });
}));

export default router;

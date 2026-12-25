import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { q, one } from '../db.js';
import { ah, required, checkPhone, clean, HttpError } from '../utils/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { notifyAdmin, detailsTable } from '../utils/mailer.js';

const router = Router();
router.use(requireAuth('customer'));
const requestLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message: { message: 'Too many requests. Please try again later.' } });

const profileOf = async (id) => {
  const c = await one('SELECT id, name, email, phone, city, signup_method, password_hash IS NOT NULL has_password, created_at FROM customers WHERE id = ?', [id]);
  return { ...c, has_password: !!c.has_password };
};

router.get('/profile', ah(async (req, res) => {
  res.json(await profileOf(req.user.id));
}));

router.put('/profile', ah(async (req, res) => {
  required(req.body, { name: 'Full name' });
  if (req.body.phone) checkPhone(req.body.phone);
  await q('UPDATE customers SET name = ?, phone = ?, city = ? WHERE id = ?', [
    clean(req.body.name).slice(0, 120), clean(req.body.phone) || null, clean(req.body.city) || null, req.user.id,
  ]);
  res.json({ message: 'Profile updated.', profile: await profileOf(req.user.id) });
}));

router.put('/password', ah(async (req, res) => {
  const c = await one('SELECT password_hash FROM customers WHERE id = ?', [req.user.id]);
  required(req.body, { new_password: 'New password' });
  if (String(req.body.new_password).length < 6) throw new HttpError(400, 'New password must be at least 6 characters.');
  // Google-only accounts may set a first password without a current one.
  if (c.password_hash && !(await bcrypt.compare(String(req.body.current_password || ''), c.password_hash))) {
    throw new HttpError(400, 'Current password is incorrect.');
  }
  await q('UPDATE customers SET password_hash = ? WHERE id = ?', [await bcrypt.hash(String(req.body.new_password), 10), req.user.id]);
  res.json({ message: c.password_hash ? 'Password updated.' : 'Password set. You can now also log in with email and password.' });
}));

// Service requests = website enquiries linked to this customer
router.get('/requests', ah(async (req, res) => {
  res.json(await q('SELECT id, service, message, status, created_at FROM enquiries WHERE customer_id = ? ORDER BY id DESC', [req.user.id]));
}));

router.post('/requests', requestLimiter, ah(async (req, res) => {
  required(req.body, { service: 'Service' });
  const c = req.customer;
  const phone = clean(req.body.phone) || c.phone;
  if (!phone) throw new HttpError(400, 'Please add your mobile number so our expert can call you.');
  checkPhone(phone);
  if (!c.phone) await q('UPDATE customers SET phone = ? WHERE id = ?', [phone, c.id]);
  const data = {
    customer_id: c.id, name: c.name, email: c.email, phone,
    service: clean(req.body.service).slice(0, 160), message: clean(req.body.message) || null, source: 'customer',
  };
  const r = await q('INSERT INTO enquiries SET ?', [data]);
  notifyAdmin(`New service request from ${c.name}`, detailsTable({ Customer: c.name, Phone: phone, Email: c.email, Service: data.service, Message: data.message, Source: 'Customer account' }));
  res.status(201).json({ id: r.insertId, message: 'Request received! Our expert will call you shortly.' });
}));

export default router;

import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { q, one } from '../db.js';
import { ah, required, clean, checkEmail, checkPhone, HttpError } from '../utils/validate.js';
import { signToken, requireAuth } from '../middleware/auth.js';
import { verifyGoogleToken, googleClientId } from '../utils/google.js';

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

const customerUser = (c) => ({ id: c.id, role: 'customer', name: c.name, email: c.email });
const touchCustomer = (id) => q('UPDATE customers SET last_login_at = NOW() WHERE id = ?', [id]);

router.post('/customer/register', loginLimiter, ah(async (req, res) => {
  const b = req.body;
  required(b, { name: 'Full name', email: 'Email', phone: 'Mobile number', password: 'Password' });
  checkEmail(b.email);
  checkPhone(b.phone);
  if (String(b.password).length < 6) throw new HttpError(400, 'Password must be at least 6 characters.');
  const email = clean(b.email).toLowerCase();
  if (await one('SELECT id FROM customers WHERE email = ?', [email])) {
    throw new HttpError(409, 'An account with this email already exists. Please log in instead.');
  }
  const data = {
    name: clean(b.name).slice(0, 120), email, phone: clean(b.phone), city: clean(b.city) || null,
    password_hash: await bcrypt.hash(String(b.password), 10), signup_method: 'email', last_login_at: new Date(),
  };
  const r = await q('INSERT INTO customers SET ?', [data]);
  const user = customerUser({ id: r.insertId, ...data });
  res.status(201).json({ token: signToken(user), user });
}));

router.post('/customer/login', loginLimiter, ah(async (req, res) => {
  required(req.body, { email: 'Email', password: 'Password' });
  const c = await one('SELECT * FROM customers WHERE email = ?', [String(req.body.email).trim().toLowerCase()]);
  if (c && !c.password_hash) throw new HttpError(401, 'This account uses Google sign-in. Please click “Sign in with Google”.');
  if (!c || !(await bcrypt.compare(String(req.body.password), c.password_hash))) {
    throw new HttpError(401, 'Invalid email or password.');
  }
  if (!c.is_active) throw new HttpError(403, 'Your account is not active. Please contact RegisterNow.');
  await touchCustomer(c.id);
  const user = customerUser(c);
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
  const user = { id: p.id, role: 'partner', type: p.type, program: p.program || null, name: p.name, email: p.email };
  res.json({ token: signToken(user), user });
}));

// Google sign-in: public Client ID for the button (empty = button hidden)
router.get('/google/config', (req, res) => {
  res.json({ clientId: googleClientId() });
});

// Google sign-in for admins, partners and customers: logs in the account with the same email
router.post('/google', loginLimiter, ah(async (req, res) => {
  const role = ['admin', 'customer'].includes(req.body.role) ? req.body.role : 'partner';
  const g = await verifyGoogleToken(req.body.credential);
  if (role === 'customer') {
    // Customers can sign up with Google: the account is made on first sign-in.
    let c = await one('SELECT * FROM customers WHERE email = ?', [g.email]);
    if (!c) {
      const data = { name: (g.name || g.email.split('@')[0]).slice(0, 120), email: g.email, signup_method: 'google', last_login_at: new Date() };
      const r = await q('INSERT INTO customers SET ?', [data]);
      c = { id: r.insertId, ...data, is_active: 1 };
    } else {
      if (!c.is_active) throw new HttpError(403, 'Your account is not active. Please contact RegisterNow.');
      await touchCustomer(c.id);
    }
    const user = customerUser(c);
    return res.json({ token: signToken(user), user });
  }
  if (role === 'admin') {
    const admin = await one('SELECT * FROM admins WHERE email = ?', [g.email]);
    if (!admin) throw new HttpError(403, `${g.email} is not an admin account.`);
    const user = { id: admin.id, role: 'admin', name: admin.name, email: admin.email };
    return res.json({ token: signToken(user), user });
  }
  const p = await one('SELECT * FROM partners WHERE email = ?', [g.email]);
  if (!p) {
    return res.status(404).json({ message: 'No partner account uses this Google email yet. Please complete the registration form.', notRegistered: true, email: g.email, name: g.name });
  }
  if (p.status === 'pending') throw new HttpError(403, 'Your application is under review. You can log in once it is approved.');
  if (p.status !== 'approved') throw new HttpError(403, 'Your partner account is not active. Please contact RegisterNow.');
  const user = { id: p.id, role: 'partner', type: p.type, program: p.program || null, name: p.name, email: p.email };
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

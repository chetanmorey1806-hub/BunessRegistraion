// Forgot / reset password for customers, partners and admins.
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import rateLimit from 'express-rate-limit';
import { q, one } from '../db.js';
import { ah, required, checkEmail, HttpError } from '../utils/validate.js';
import { escapeHtml, mailReady, sendMail } from '../utils/mailer.js';

const router = Router();
const limiter = (limit) => rateLimit({ windowMs: 15 * 60 * 1000, limit, message: { message: 'Too many attempts. Please try again after 15 minutes.' } });

const VALID_MINUTES = 30;
const MAX_LINKS = 3; // per account in VALID_MINUTES, so nobody's inbox can be flooded
const TABLES = { customer: 'customers', partner: 'partners', admin: 'admins' };
const hash = (token) => crypto.createHash('sha256').update(token).digest('hex');
// Always our own configured address, never the request's Host header.
const siteUrl = () => (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim().replace(/\/$/, '');

function roleOf(body) {
  if (!Object.hasOwn(TABLES, String(body.role))) throw new HttpError(400, 'Invalid account type.');
  return String(body.role);
}

async function sendResetLink(role, email) {
  const user = await one(`SELECT * FROM ${TABLES[role]} WHERE email = ?`, [email]);
  if (!user || (role === 'customer' && !user.is_active)) return;
  await q('DELETE FROM password_resets WHERE expires_at < NOW() - INTERVAL 1 DAY');
  const token = crypto.randomBytes(32).toString('hex');
  const { insertId } = await q('INSERT INTO password_resets (role, user_id, token_hash, expires_at) VALUES (?, ?, ?, NOW() + INTERVAL ? MINUTE)', [role, user.id, hash(token), VALID_MINUTES]);
  // Counted after saving, so requests sent at the same moment cannot slip past the limit.
  const recent = await one('SELECT COUNT(*) n FROM password_resets WHERE role = ? AND user_id = ? AND id <= ? AND created_at > NOW() - INTERVAL ? MINUTE', [role, user.id, insertId, VALID_MINUTES]);
  if (recent.n > MAX_LINKS) {
    await q('DELETE FROM password_resets WHERE id = ?', [insertId]);
    return;
  }
  // The token sits after "#", so browsers never send it to a server or in a Referer header.
  const link = `${siteUrl()}/reset-password?role=${role}#${token}`;
  if (!mailReady && process.env.NODE_ENV !== 'production') console.log(`[mail:console] Password reset link: ${link}`);
  await sendMail({
    to: user.email,
    subject: 'Reset your RegisterNow password',
    html: `<p>Hi ${escapeHtml(user.name)},</p><p>We received a request to reset the password of your RegisterNow ${role} account.</p>
<p><a href="${link}" style="display:inline-block;padding:12px 22px;background:#1f56b8;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold">Set a new password</a></p>
<p>This link works once and expires in ${VALID_MINUTES} minutes. If the button does not open, copy this link into your browser:<br>${link}</p>
<p>If you did not ask for this, please ignore this email. Your password will not change.</p><p>— Team RegisterNow</p>`,
  });
}

router.post('/forgot-password', limiter(8), ah(async (req, res) => {
  const role = roleOf(req.body);
  required(req.body, { email: 'Email' });
  checkEmail(req.body.email);
  // Not awaited, and the reply is the same for every email: it must not reveal who has an account.
  sendResetLink(role, String(req.body.email).trim().toLowerCase()).catch((err) => console.error('[password reset]', err.message));
  if (!mailReady) throw new HttpError(503, 'Password reset by email is not available right now. Please contact us for help.');
  res.json({ message: `If an account exists for this email, a reset link has been sent. It is valid for ${VALID_MINUTES} minutes.` });
}));

router.post('/reset-password', limiter(20), ah(async (req, res) => {
  const role = roleOf(req.body);
  required(req.body, { token: 'Reset link', new_password: 'New password' });
  const password = String(req.body.new_password);
  if (password.length < 6) throw new HttpError(400, 'New password must be at least 6 characters.');
  const tokenHash = hash(String(req.body.token));
  // Claiming the link and checking it is one statement, so it can never be used twice.
  const claim = await q('UPDATE password_resets SET used_at = NOW() WHERE token_hash = ? AND role = ? AND used_at IS NULL AND expires_at > NOW()', [tokenHash, role]);
  if (claim.affectedRows !== 1) throw new HttpError(400, 'This reset link has expired or was already used. Please request a new one.');

  const { user_id: userId } = await one('SELECT user_id FROM password_resets WHERE token_hash = ?', [tokenHash]);
  // password_changed_at also signs out every device that logged in earlier (see middleware/auth.js).
  await q(`UPDATE ${TABLES[role]} SET password_hash = ?, password_changed_at = NOW() WHERE id = ?`, [await bcrypt.hash(password, 10), userId]);
  await q('UPDATE password_resets SET used_at = NOW() WHERE role = ? AND user_id = ? AND used_at IS NULL', [role, userId]);

  const user = await one(`SELECT name, email FROM ${TABLES[role]} WHERE id = ?`, [userId]);
  if (user) sendMail({ to: user.email, subject: 'Your RegisterNow password was changed', html: `<p>Hi ${escapeHtml(user.name)},</p><p>The password of your RegisterNow ${role} account was just changed. If this was not you, please contact us immediately.</p><p>— Team RegisterNow</p>` });
  res.json({ message: 'Password changed. Please log in with your new password.' });
}));

export default router;

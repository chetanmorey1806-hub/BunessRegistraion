import jwt from 'jsonwebtoken';
import { one } from '../db.js';

const SECRET = () => process.env.JWT_SECRET || 'dev-secret-change-me';

export function signToken(payload) {
  return jwt.sign(payload, SECRET(), { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

/** requireAuth('admin'), requireAuth('partner') or requireAuth('customer') */
export function requireAuth(role) {
  return async (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Please log in to continue.' });
    try {
      const payload = jwt.verify(token, SECRET());
      if (role && payload.role !== role) return res.status(403).json({ message: 'Access denied.' });

      // Tokens issued before a password reset stop working.
      const table = { admin: 'admins', partner: 'partners', customer: 'customers' }[payload.role];
      const account = table && await one(`SELECT UNIX_TIMESTAMP(password_changed_at) changed FROM ${table} WHERE id = ?`, [payload.id]);
      if (!account || (account.changed && payload.iat < account.changed)) return res.status(401).json({ message: 'Session expired. Please log in again.' });

      if (payload.role === 'partner') {
        // Re-check status so suspended partners lose access immediately.
        const partner = await one('SELECT id, type, status, name, email, commission_rate FROM partners WHERE id = ?', [payload.id]);
        if (!partner || partner.status !== 'approved') {
          return res.status(403).json({ message: 'Your partner account is not active.' });
        }
        req.partner = partner;
      }
      if (payload.role === 'customer') {
        const customer = await one('SELECT id, name, email, phone, city, is_active FROM customers WHERE id = ?', [payload.id]);
        if (!customer || !customer.is_active) return res.status(403).json({ message: 'Your account is not active. Please contact RegisterNow.' });
        req.customer = customer;
      }
      req.user = payload;
      next();
    } catch {
      return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }
  };
}

export function requirePartnerType(type) {
  return (req, res, next) => {
    if (req.partner?.type !== type) {
      return res.status(403).json({ message: `This feature is only for ${type === 'referral' ? 'referral' : 'white-label'} partners.` });
    }
    next();
  };
}

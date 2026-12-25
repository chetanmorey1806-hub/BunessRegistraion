/*
 * WhatsApp for the admin panel (all routes need an admin login).
 *
 *   GET    /api/admin/whatsapp/wallet            balance, added, spent, message counts, by purpose
 *   GET    /api/admin/whatsapp/wallet/txns       every credit (recharge) and debit (message)
 *   POST   /api/admin/whatsapp/wallet/recharge   add money to the wallet
 *   GET    /api/admin/whatsapp/messages          every message sent: to whom, name, date & time, purpose, text
 *   POST   /api/admin/whatsapp/send              record a message, take ₹0.20, return the wa.me link
 *   GET/POST/PUT/DELETE /api/admin/whatsapp/templates[/:id]
 */
import { Router } from 'express';
import { q, one } from '../db.js';
import { ah, required, clean, HttpError } from '../utils/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { PRICE, balance, normalizeNumber, waLink, recordMessage, recharge } from '../utils/whatsappWallet.js';

const router = Router();
router.use(requireAuth('admin'));

export const PURPOSES = ['enquiry_followup', 'partner_approved', 'partner_update', 'lead_update', 'commission_paid',
  'order_update', 'documents_pending', 'support_reply', 'general'];
const PARTY_TYPES = ['enquiry', 'partner', 'lead', 'wl_order', 'partner_enquiry', 'customer', 'other'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const like = (s) => `%${String(s).trim()}%`;

/* ---------------- Wallet ---------------- */

router.get('/wallet', ah(async (_req, res) => {
  const [money] = await q(`SELECT
      COALESCE(SUM(CASE WHEN kind = 'credit' THEN amount END), 0) credited,
      COALESCE(SUM(CASE WHEN kind = 'debit' THEN amount END), 0) spent
    FROM whatsapp_wallet_txns`);
  const [c] = await q(`SELECT COUNT(*) total,
      COALESCE(SUM(DATE(created_at) = CURDATE()), 0) today,
      COALESCE(SUM(created_at >= DATE_FORMAT(CURDATE(), '%Y-%m-01')), 0) month,
      COUNT(DISTINCT to_number) numbers,
      MAX(created_at) last_at
    FROM whatsapp_messages`);
  const byPurpose = await q(`SELECT purpose, COUNT(*) count, COALESCE(SUM(cost), 0) spent
    FROM whatsapp_messages GROUP BY purpose ORDER BY count DESC`);
  res.json({
    balance: await balance(), credited: Number(money.credited), spent: Number(money.spent), price: PRICE,
    messages: Number(c.total), today: Number(c.today), month: Number(c.month), numbers: Number(c.numbers), last_at: c.last_at,
    by_purpose: byPurpose.map((r) => ({ purpose: r.purpose, count: Number(r.count), spent: Number(r.spent) })),
  });
}));

router.get('/wallet/txns', ah(async (req, res) => {
  const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50));
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const where = []; const params = [];
  if (['credit', 'debit'].includes(req.query.kind)) { where.push('t.kind = ?'); params.push(req.query.kind); }
  const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [{ n }] = await q(`SELECT COUNT(*) n FROM whatsapp_wallet_txns t ${w}`, params);
  const rows = await q(`SELECT t.*, a.name created_by_name FROM whatsapp_wallet_txns t
    LEFT JOIN admins a ON a.id = t.created_by ${w} ORDER BY t.id DESC LIMIT ? OFFSET ?`, [...params, limit, (page - 1) * limit]);
  res.json({ rows, total: Number(n), page, limit });
}));

router.post('/wallet/recharge', ah(async (req, res) => {
  required(req.body, { amount: 'Amount' });
  const out = await recharge(Number(req.body.amount), clean(req.body.note) || 'Wallet recharge', req.user.id);
  res.json({ message: `₹${Number(req.body.amount).toLocaleString('en-IN')} added to the WhatsApp wallet.`, ...out });
}));

/* ---------------- Messages ---------------- */

router.get('/messages', ah(async (req, res) => {
  const limit = Math.min(500, Math.max(1, parseInt(req.query.limit, 10) || 25));
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const where = []; const params = [];
  if (req.query.search) {
    where.push('(m.to_number LIKE ? OR m.party_name LIKE ? OR m.ref_no LIKE ? OR m.message LIKE ? OR m.sent_by_name LIKE ?)');
    params.push(...Array(5).fill(like(String(req.query.search).replace(/^\+/, ''))));
  }
  if (PURPOSES.includes(req.query.purpose)) { where.push('m.purpose = ?'); params.push(req.query.purpose); }
  if (DATE_RE.test(String(req.query.from || ''))) { where.push('m.created_at >= ?'); params.push(`${req.query.from} 00:00:00`); }
  if (DATE_RE.test(String(req.query.to || ''))) { where.push('m.created_at <= ?'); params.push(`${req.query.to} 23:59:59`); }
  const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [tot] = await q(`SELECT COUNT(*) n, COALESCE(SUM(m.cost), 0) spent FROM whatsapp_messages m ${w}`, params);
  const rows = await q(`SELECT m.* FROM whatsapp_messages m ${w} ORDER BY m.id DESC LIMIT ? OFFSET ?`, [...params, limit, (page - 1) * limit]);
  res.json({ rows, total: Number(tot.n), spent: Number(tot.spent), page, limit });
}));

router.post('/send', ah(async (req, res) => {
  required(req.body, { to: 'WhatsApp number', message: 'Message' });
  const to = normalizeNumber(req.body.to);
  const message = String(req.body.message).trim();
  if (message.length > 4000) throw new HttpError(400, 'The message is too long (max 4000 characters).');
  if (/\{\{\s*\w+\s*\}\}/.test(message)) throw new HttpError(400, 'The message still has blanks like {{name}} — please fill them in first.');
  const purpose = PURPOSES.includes(req.body.purpose) ? req.body.purpose : 'general';
  const partyType = PARTY_TYPES.includes(req.body.party_type) ? req.body.party_type : 'other';
  const templateId = Number(req.body.template_id) || null;

  const out = await recordMessage({
    to, message, purpose, partyType, templateId,
    partyId: Number(req.body.party_id) || null,
    partyName: clean(req.body.name) ? String(clean(req.body.name)).slice(0, 200) : null,
    refNo: clean(req.body.ref_no) ? String(clean(req.body.ref_no)).slice(0, 80) : null,
    sentBy: req.user.id,
  });
  res.status(201).json({ ...out, link: waLink(to, message), message: `Message saved — ₹${out.cost.toFixed(2)} taken from the wallet.` });
}));

/* ---------------- Templates ---------------- */

router.get('/templates', ah(async (req, res) => {
  const active = req.query.active === '1' ? 'WHERE is_active = 1' : '';
  res.json(await q(`SELECT * FROM whatsapp_templates ${active} ORDER BY FIELD(purpose, ${PURPOSES.map(() => '?').join(',')}), name`, PURPOSES));
}));

function templateInput(body) {
  required(body, { name: 'Template name', body: 'Message text' });
  const name = String(clean(body.name)).slice(0, 120);
  const text = String(body.body).trim();
  if (text.length > 4000) throw new HttpError(400, 'The message is too long (max 4000 characters).');
  return { name, body: text, purpose: PURPOSES.includes(body.purpose) ? body.purpose : 'general', is_active: body.is_active === false || body.is_active === 0 ? 0 : 1 };
}

router.post('/templates', ah(async (req, res) => {
  const t = templateInput(req.body);
  if (await one('SELECT id FROM whatsapp_templates WHERE name = ?', [t.name])) throw new HttpError(409, 'A template with this name already exists.');
  const r = await q('INSERT INTO whatsapp_templates SET ?', [t]);
  res.status(201).json({ id: r.insertId, message: 'Template created.' });
}));

router.put('/templates/:id', ah(async (req, res) => {
  const t = templateInput(req.body);
  const dupe = await one('SELECT id FROM whatsapp_templates WHERE name = ? AND id <> ?', [t.name, req.params.id]);
  if (dupe) throw new HttpError(409, 'A template with this name already exists.');
  const r = await q('UPDATE whatsapp_templates SET ? WHERE id = ?', [t, req.params.id]);
  if (!r.affectedRows) throw new HttpError(404, 'Template not found.');
  res.json({ message: 'Template saved.' });
}));

router.delete('/templates/:id', ah(async (req, res) => {
  const r = await q('DELETE FROM whatsapp_templates WHERE id = ?', [req.params.id]);
  if (!r.affectedRows) throw new HttpError(404, 'Template not found.');
  res.json({ message: 'Template deleted.' });
}));

export default router;

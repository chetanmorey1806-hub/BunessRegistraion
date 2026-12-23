import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { q, one } from '../db.js';
import { ah, required, checkPhone, checkEmail, pick, clean, HttpError } from '../utils/validate.js';
import { requireAuth, requirePartnerType } from '../middleware/auth.js';
import { upload, sendStoredFile } from '../utils/upload.js';
import { notifyAdmin, detailsTable } from '../utils/mailer.js';

const router = Router();
router.use(requireAuth('partner'));

const referralOnly = requirePartnerType('referral');
const whitelabelOnly = requirePartnerType('whitelabel');

/* ---------------- Profile ---------------- */

const PROFILE_FIELDS = ['name', 'phone', 'company', 'profession', 'city', 'state', 'address', 'gst_number', 'pan_number', 'bank_name', 'account_number', 'ifsc', 'upi_id'];

router.get('/profile', ah(async (req, res) => {
  const p = await one('SELECT * FROM partners WHERE id = ?', [req.partner.id]);
  delete p.password_hash;
  delete p.admin_notes;
  res.json(p);
}));

router.put('/profile', ah(async (req, res) => {
  const data = pick(req.body, PROFILE_FIELDS);
  if (data.name === null) throw new HttpError(400, 'Name is required.');
  if (data.phone !== undefined) checkPhone(data.phone);
  if (Object.keys(data).length) await q('UPDATE partners SET ? WHERE id = ?', [data, req.partner.id]);
  res.json({ message: 'Profile updated.' });
}));

router.put('/password', ah(async (req, res) => {
  required(req.body, { current_password: 'Current password', new_password: 'New password' });
  if (String(req.body.new_password).length < 6) throw new HttpError(400, 'New password must be at least 6 characters.');
  const p = await one('SELECT password_hash FROM partners WHERE id = ?', [req.partner.id]);
  if (!(await bcrypt.compare(String(req.body.current_password), p.password_hash))) throw new HttpError(400, 'Current password is incorrect.');
  await q('UPDATE partners SET password_hash = ? WHERE id = ?', [await bcrypt.hash(String(req.body.new_password), 10), req.partner.id]);
  res.json({ message: 'Password updated.' });
}));

/* ---------------- Dashboard stats ---------------- */

router.get('/stats', ah(async (req, res) => {
  const id = req.partner.id;
  if (req.partner.type === 'referral') {
    const byStatus = await q('SELECT status, COUNT(*) c FROM referral_leads WHERE partner_id = ? GROUP BY status', [id]);
    const comm = await one(
      `SELECT
         COALESCE(SUM(CASE WHEN commission_status IN ('pending','approved') THEN commission_amount END),0) pending,
         COALESCE(SUM(CASE WHEN commission_status = 'paid' THEN commission_amount END),0) paid,
         COALESCE(SUM(CASE WHEN commission_status <> 'not_eligible' THEN commission_amount END),0) total
       FROM referral_leads WHERE partner_id = ?`, [id]);
    const recent = await q('SELECT id, client_name, service, status, created_at FROM referral_leads WHERE partner_id = ? ORDER BY id DESC LIMIT 5', [id]);
    return res.json({ type: 'referral', commission_rate: req.partner.commission_rate, byStatus: Object.fromEntries(byStatus.map((r) => [r.status, r.c])), commission: comm, recent });
  }
  const byStatus = await q('SELECT status, COUNT(*) c FROM wl_requests WHERE partner_id = ? GROUP BY status', [id]);
  const clients = await one('SELECT COUNT(*) c FROM wl_clients WHERE partner_id = ?', [id]);
  const recent = await q(
    `SELECT r.id, r.order_no, r.service, r.status, r.created_at, c.name client_name
     FROM wl_requests r LEFT JOIN wl_clients c ON c.id = r.client_id
     WHERE r.partner_id = ? ORDER BY r.id DESC LIMIT 5`, [id]);
  res.json({ type: 'whitelabel', byStatus: Object.fromEntries(byStatus.map((r) => [r.status, r.c])), clients: clients.c, recent });
}));

/* ---------------- Referral leads ---------------- */

router.get('/leads', referralOnly, ah(async (req, res) => {
  const params = [req.partner.id];
  let sql = 'SELECT id, client_name, client_email, client_phone, client_city, service, notes, status, deal_value, commission_amount, commission_status, paid_on, payment_ref, created_at, updated_at FROM referral_leads WHERE partner_id = ?';
  if (req.query.status) { sql += ' AND status = ?'; params.push(req.query.status); }
  if (req.query.commission) { sql += " AND commission_status <> 'not_eligible'"; }
  sql += ' ORDER BY id DESC';
  res.json(await q(sql, params));
}));

router.post('/leads', referralOnly, ah(async (req, res) => {
  const b = req.body;
  required(b, { client_name: 'Client name', client_phone: 'Client phone', service: 'Service' });
  checkPhone(b.client_phone);
  checkEmail(b.client_email, true);
  const data = {
    partner_id: req.partner.id,
    client_name: clean(b.client_name), client_email: clean(b.client_email) || null,
    client_phone: clean(b.client_phone), client_city: clean(b.client_city) || null,
    service: clean(b.service), notes: clean(b.notes) || null,
  };
  const r = await q('INSERT INTO referral_leads SET ?', [data]);
  notifyAdmin(`New referral lead from ${req.partner.name}`, detailsTable({ Partner: req.partner.name, Client: data.client_name, Phone: data.client_phone, Service: data.service, Notes: data.notes }));
  res.status(201).json({ id: r.insertId, message: 'Lead submitted successfully.' });
}));

/* ---------------- White-label: clients ---------------- */

const CLIENT_FIELDS = ['name', 'business_name', 'email', 'phone', 'pan_number', 'address'];

router.get('/clients', whitelabelOnly, ah(async (req, res) => {
  res.json(await q(
    `SELECT c.*, (SELECT COUNT(*) FROM wl_requests r WHERE r.client_id = c.id) requests
     FROM wl_clients c WHERE c.partner_id = ? ORDER BY c.id DESC`, [req.partner.id]));
}));

router.post('/clients', whitelabelOnly, ah(async (req, res) => {
  required(req.body, { name: 'Client name' });
  checkEmail(req.body.email, true);
  const data = { ...pick(req.body, CLIENT_FIELDS), partner_id: req.partner.id };
  const r = await q('INSERT INTO wl_clients SET ?', [data]);
  res.status(201).json({ id: r.insertId, message: 'Client added.' });
}));

router.put('/clients/:id', whitelabelOnly, ah(async (req, res) => {
  const data = pick(req.body, CLIENT_FIELDS);
  if (data.name === null) throw new HttpError(400, 'Client name is required.');
  const r = await q('UPDATE wl_clients SET ? WHERE id = ? AND partner_id = ?', [data, req.params.id, req.partner.id]);
  if (!r.affectedRows) throw new HttpError(404, 'Client not found.');
  res.json({ message: 'Client updated.' });
}));

router.delete('/clients/:id', whitelabelOnly, ah(async (req, res) => {
  const r = await q('DELETE FROM wl_clients WHERE id = ? AND partner_id = ?', [req.params.id, req.partner.id]);
  if (!r.affectedRows) throw new HttpError(404, 'Client not found.');
  res.json({ message: 'Client removed.' });
}));

/* ---------------- White-label: service requests / orders ---------------- */

router.get('/requests', whitelabelOnly, ah(async (req, res) => {
  const params = [req.partner.id];
  let sql = `SELECT r.id, r.order_no, r.service, r.status, r.priority, r.quoted_price, r.created_at, r.updated_at,
                    c.name client_name, c.business_name,
                    (SELECT COUNT(*) FROM wl_documents d WHERE d.request_id = r.id) documents
             FROM wl_requests r LEFT JOIN wl_clients c ON c.id = r.client_id
             WHERE r.partner_id = ?`;
  if (req.query.status) { sql += ' AND r.status = ?'; params.push(req.query.status); }
  if (req.query.client_id) { sql += ' AND r.client_id = ?'; params.push(req.query.client_id); }
  sql += ' ORDER BY r.id DESC';
  res.json(await q(sql, params));
}));

router.post('/requests', whitelabelOnly, upload.array('documents', 10), ah(async (req, res) => {
  const b = req.body;
  required(b, { service: 'Service' });
  let clientId = b.client_id ? Number(b.client_id) : null;
  if (clientId) {
    const c = await one('SELECT id FROM wl_clients WHERE id = ? AND partner_id = ?', [clientId, req.partner.id]);
    if (!c) throw new HttpError(400, 'Selected client not found.');
  }
  const r = await q('INSERT INTO wl_requests SET ?', [{
    partner_id: req.partner.id, client_id: clientId, service: clean(b.service),
    details: clean(b.details) || null, priority: b.priority === 'urgent' ? 'urgent' : 'normal',
  }]);
  const orderNo = `RN-WL-${String(r.insertId).padStart(5, '0')}`;
  await q('UPDATE wl_requests SET order_no = ? WHERE id = ?', [orderNo, r.insertId]);
  await saveDocs(r.insertId, req.files, 'partner');
  notifyAdmin(`New white-label request ${orderNo}`, detailsTable({ Partner: req.partner.name, Service: b.service, Priority: b.priority, Details: b.details, Documents: req.files?.length || 0 }));
  res.status(201).json({ id: r.insertId, order_no: orderNo, message: `Request ${orderNo} submitted.` });
}));

router.get('/requests/:id', whitelabelOnly, ah(async (req, res) => {
  const r = await one(
    `SELECT r.*, c.name client_name, c.business_name, c.phone client_phone, c.email client_email
     FROM wl_requests r LEFT JOIN wl_clients c ON c.id = r.client_id
     WHERE r.id = ? AND r.partner_id = ?`, [req.params.id, req.partner.id]);
  if (!r) throw new HttpError(404, 'Request not found.');
  r.documents = await q('SELECT id, original_name, mime_type, size, uploaded_by, created_at FROM wl_documents WHERE request_id = ? ORDER BY id DESC', [r.id]);
  res.json(r);
}));

router.post('/requests/:id/documents', whitelabelOnly, upload.array('documents', 10), ah(async (req, res) => {
  const r = await one('SELECT id, order_no FROM wl_requests WHERE id = ? AND partner_id = ?', [req.params.id, req.partner.id]);
  if (!r) throw new HttpError(404, 'Request not found.');
  if (!req.files?.length) throw new HttpError(400, 'Please choose at least one file.');
  await saveDocs(r.id, req.files, 'partner');
  await q("UPDATE wl_requests SET status = IF(status = 'documents_pending', 'in_progress', status) WHERE id = ?", [r.id]);
  notifyAdmin(`Documents uploaded for ${r.order_no}`, `<p>${req.partner.name} uploaded ${req.files.length} document(s).</p>`);
  res.json({ message: 'Documents uploaded.' });
}));

router.get('/documents/:id', whitelabelOnly, ah(async (req, res) => {
  const doc = await one(
    `SELECT d.* FROM wl_documents d JOIN wl_requests r ON r.id = d.request_id
     WHERE d.id = ? AND r.partner_id = ?`, [req.params.id, req.partner.id]);
  if (!doc) throw new HttpError(404, 'Document not found.');
  sendStoredFile(res, doc);
}));

export async function saveDocs(requestId, files, by) {
  for (const f of files || []) {
    await q('INSERT INTO wl_documents SET ?', [{
      request_id: requestId, original_name: f.originalname.slice(0, 250), stored_name: f.filename,
      mime_type: f.mimetype, size: f.size, uploaded_by: by,
    }]);
  }
}

/* ---------------- Partner enquiries / support ---------------- */

router.get('/enquiries', ah(async (req, res) => {
  res.json(await q('SELECT * FROM partner_enquiries WHERE partner_id = ? ORDER BY id DESC', [req.partner.id]));
}));

router.post('/enquiries', ah(async (req, res) => {
  required(req.body, { subject: 'Subject', message: 'Message' });
  const r = await q('INSERT INTO partner_enquiries SET ?', [{ partner_id: req.partner.id, subject: clean(req.body.subject), message: clean(req.body.message) }]);
  notifyAdmin(`Partner enquiry: ${clean(req.body.subject)}`, detailsTable({ Partner: req.partner.name, Subject: req.body.subject, Message: req.body.message }));
  res.status(201).json({ id: r.insertId, message: 'Your enquiry has been sent to the RegisterNow team.' });
}));

export default router;

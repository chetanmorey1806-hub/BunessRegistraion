import { Router } from 'express';
import { q, one } from '../db.js';
import { ah, required, pick, clean, HttpError } from '../utils/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { upload, uploadImage, sendStoredFile } from '../utils/upload.js';
import { notifyStatusChange } from '../utils/notify.js';
import { listPayments } from '../utils/payments.js';
import { escapeHtml, sendMail } from '../utils/mailer.js';
import { deleteEnquiry, listEnquiryDocs, saveEnquiryDocs } from '../utils/enquiryDocs.js';
import { saveDocs } from './partner.js';
import { parseService } from './public.js';

const router = Router();
router.use(requireAuth('admin'));

const like = (s) => `%${String(s).trim()}%`;
const label = (s) => String(s || '').replace(/_/g, ' ');

/* ---------------- Dashboard overview ---------------- */

router.get('/dashboard', ah(async (_req, res) => {
  const [counts] = await q(`SELECT
      (SELECT COUNT(*) FROM enquiries) enquiries,
      (SELECT COUNT(*) FROM enquiries WHERE status = 'new') new_enquiries,
      (SELECT COUNT(*) FROM partners WHERE status = 'approved') active_partners,
      (SELECT COUNT(*) FROM partners WHERE status = 'pending') pending_applications,
      (SELECT COUNT(*) FROM referral_leads) leads,
      (SELECT COUNT(*) FROM referral_leads WHERE status = 'converted') converted_leads,
      (SELECT COUNT(*) FROM wl_requests) wl_requests,
      (SELECT COUNT(*) FROM wl_requests WHERE status NOT IN ('completed','cancelled')) open_wl_requests,
      (SELECT COUNT(*) FROM partner_enquiries WHERE status = 'open') open_partner_enquiries,
      (SELECT COUNT(*) FROM customers) customers,
      (SELECT COALESCE(SUM(commission_amount),0) FROM referral_leads WHERE commission_status IN ('pending','approved')) commission_due,
      (SELECT COALESCE(SUM(commission_amount),0) FROM referral_leads WHERE commission_status = 'paid') commission_paid`);

  const months = await q(`
    WITH RECURSIVE m AS (
      SELECT DATE_FORMAT(CURDATE() - INTERVAL 5 MONTH, '%Y-%m-01') d
      UNION ALL SELECT DATE_FORMAT(d + INTERVAL 1 MONTH, '%Y-%m-01') FROM m WHERE d < DATE_FORMAT(CURDATE(), '%Y-%m-01')
    )
    SELECT DATE_FORMAT(m.d, '%b %Y') month,
      (SELECT COUNT(*) FROM enquiries e WHERE DATE_FORMAT(e.created_at, '%Y-%m-01') = m.d) enquiries,
      (SELECT COUNT(*) FROM referral_leads l WHERE DATE_FORMAT(l.created_at, '%Y-%m-01') = m.d) leads,
      (SELECT COUNT(*) FROM wl_requests r WHERE DATE_FORMAT(r.created_at, '%Y-%m-01') = m.d) requests
    FROM m ORDER BY m.d`);

  const recentEnquiries = await q('SELECT id, name, phone, service, status, created_at FROM enquiries ORDER BY id DESC LIMIT 5');
  const recentApplications = await q('SELECT id, name, type, city, status, created_at FROM partners ORDER BY id DESC LIMIT 5');
  res.json({ counts, months, recentEnquiries, recentApplications });
}));

/* ---------------- Partner applications / partners ---------------- */

router.get('/partners', ah(async (req, res) => {
  const { type, status, search } = req.query;
  const where = []; const params = [];
  if (type === 'coworking') where.push("p.program = 'coworking'");
  else if (type) { where.push('p.type = ? AND p.program IS NULL'); params.push(type); }
  if (status) { where.push('p.status = ?'); params.push(status); }
  if (search) { where.push('(p.name LIKE ? OR p.email LIKE ? OR p.phone LIKE ? OR p.company LIKE ? OR p.city LIKE ?)'); params.push(...Array(5).fill(like(search))); }
  res.json(await q(
    `SELECT p.id, p.type, p.program, p.name, p.email, p.phone, p.company, p.city, p.status, p.commission_rate, p.created_at,
       (SELECT COUNT(*) FROM referral_leads l WHERE l.partner_id = p.id) leads,
       (SELECT COUNT(*) FROM wl_requests r WHERE r.partner_id = p.id) requests
     FROM partners p ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY p.id DESC`, params));
}));

router.get('/partners/:id', ah(async (req, res) => {
  const p = await one('SELECT * FROM partners WHERE id = ?', [req.params.id]);
  if (!p) throw new HttpError(404, 'Partner not found.');
  delete p.password_hash;
  p.stats = await one(`SELECT
      (SELECT COUNT(*) FROM referral_leads WHERE partner_id = ?) leads,
      (SELECT COUNT(*) FROM referral_leads WHERE partner_id = ? AND status = 'converted') converted,
      (SELECT COALESCE(SUM(commission_amount),0) FROM referral_leads WHERE partner_id = ? AND commission_status = 'paid') commission_paid,
      (SELECT COALESCE(SUM(commission_amount),0) FROM referral_leads WHERE partner_id = ? AND commission_status IN ('pending','approved')) commission_due,
      (SELECT COUNT(*) FROM wl_requests WHERE partner_id = ?) requests,
      (SELECT COUNT(*) FROM wl_clients WHERE partner_id = ?) clients`, Array(6).fill(p.id));
  res.json(p);
}));

router.patch('/partners/:id', ah(async (req, res) => {
  const data = pick(req.body, ['status', 'commission_rate', 'admin_notes']);
  if (data.status && !['pending', 'approved', 'rejected', 'suspended'].includes(data.status)) throw new HttpError(400, 'Invalid status.');
  if (data.commission_rate !== undefined) {
    const rate = Number(data.commission_rate);
    if (Number.isNaN(rate) || rate < 0 || rate > 100) throw new HttpError(400, 'Commission rate must be between 0 and 100.');
    data.commission_rate = rate;
  }
  const before = await one('SELECT * FROM partners WHERE id = ?', [req.params.id]);
  if (!before) throw new HttpError(404, 'Partner not found.');
  if (Object.keys(data).length) await q('UPDATE partners SET ? WHERE id = ?', [data, req.params.id]);

  if (data.status && data.status !== before.status && ['approved', 'rejected'].includes(data.status)) {
    const approved = data.status === 'approved';
    sendMail({
      to: before.email,
      subject: approved ? 'Your RegisterNow partner account is approved 🎉' : 'Update on your RegisterNow partner application',
      html: approved
        ? `<p>Hi ${before.name},</p><p>Your application has been approved. You can now log in to the RegisterNow Partner Portal using your registered email and password.</p><p>— Team RegisterNow</p>`
        : `<p>Hi ${before.name},</p><p>Thank you for your interest. Unfortunately we are unable to approve your partner application at this time. Please contact us for details.</p><p>— Team RegisterNow</p>`,
    });
  }
  res.json({ message: 'Partner updated.' });
}));

router.delete('/partners/:id', ah(async (req, res) => {
  await q('DELETE FROM partners WHERE id = ?', [req.params.id]);
  res.json({ message: 'Partner deleted.' });
}));

/* ---------------- Referral leads & commissions ---------------- */

router.get('/leads', ah(async (req, res) => {
  const { status, commission_status, partner_id, search } = req.query;
  const where = []; const params = [];
  if (status) { where.push('l.status = ?'); params.push(status); }
  if (commission_status) { where.push('l.commission_status = ?'); params.push(commission_status); }
  if (partner_id) { where.push('l.partner_id = ?'); params.push(partner_id); }
  if (search) { where.push('(l.client_name LIKE ? OR l.client_phone LIKE ? OR l.service LIKE ? OR p.name LIKE ?)'); params.push(...Array(4).fill(like(search))); }
  res.json(await q(
    `SELECT l.*, p.name partner_name, p.phone partner_phone, p.commission_rate
     FROM referral_leads l JOIN partners p ON p.id = l.partner_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY l.id DESC`, params));
}));

router.patch('/leads/:id', ah(async (req, res) => {
  const lead = await one('SELECT l.*, p.commission_rate, p.email partner_email, p.name partner_name FROM referral_leads l JOIN partners p ON p.id = l.partner_id WHERE l.id = ?', [req.params.id]);
  if (!lead) throw new HttpError(404, 'Lead not found.');
  const data = pick(req.body, ['status', 'deal_value', 'commission_amount', 'commission_status', 'paid_on', 'payment_ref', 'admin_notes']);
  if (data.status && !['submitted', 'contacted', 'in_progress', 'converted', 'rejected'].includes(data.status)) throw new HttpError(400, 'Invalid status.');
  if (data.commission_status && !['not_eligible', 'pending', 'approved', 'paid'].includes(data.commission_status)) throw new HttpError(400, 'Invalid commission status.');

  // Auto-calculate commission when a deal value is set and no explicit amount is given.
  if (data.deal_value !== undefined && data.commission_amount === undefined) {
    data.commission_amount = Math.round(Number(data.deal_value || 0) * Number(lead.commission_rate) ) / 100;
  }
  const newStatus = data.status || lead.status;
  if (newStatus === 'converted' && lead.commission_status === 'not_eligible' && !data.commission_status) data.commission_status = 'pending';
  if (data.commission_status === 'paid' && !data.paid_on && !lead.paid_on) data.paid_on = new Date().toISOString().slice(0, 10);

  if (Object.keys(data).length) await q('UPDATE referral_leads SET ? WHERE id = ?', [data, lead.id]);
  if (data.status && data.status !== lead.status) {
    sendMail({ to: lead.partner_email, subject: `Lead update: ${lead.client_name} is now "${label(data.status)}"`, html: `<p>Hi ${lead.partner_name},</p><p>The status of your referral <b>${lead.client_name}</b> (${lead.service}) has changed to <b>${label(data.status)}</b>.</p>` });
  }
  res.json({ message: 'Lead updated.' });
}));

router.delete('/leads/:id', ah(async (req, res) => {
  await q('DELETE FROM referral_leads WHERE id = ?', [req.params.id]);
  res.json({ message: 'Lead deleted.' });
}));

/* ---------------- White-label requests ---------------- */

router.get('/requests', ah(async (req, res) => {
  const { status, partner_id, search } = req.query;
  const where = []; const params = [];
  if (status) { where.push('r.status = ?'); params.push(status); }
  if (partner_id) { where.push('r.partner_id = ?'); params.push(partner_id); }
  if (search) { where.push('(r.order_no LIKE ? OR r.service LIKE ? OR p.name LIKE ? OR c.name LIKE ?)'); params.push(...Array(4).fill(like(search))); }
  res.json(await q(
    `SELECT r.id, r.order_no, r.service, r.status, r.priority, r.quoted_price, r.created_at, r.updated_at,
            p.name partner_name, p.phone partner_phone, p.company partner_company, c.name client_name,
            (SELECT COUNT(*) FROM wl_documents d WHERE d.request_id = r.id) documents
     FROM wl_requests r JOIN partners p ON p.id = r.partner_id LEFT JOIN wl_clients c ON c.id = r.client_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY r.id DESC`, params));
}));

router.get('/requests/:id', ah(async (req, res) => {
  const r = await one(
    `SELECT r.*, p.name partner_name, p.company partner_company, p.email partner_email, p.phone partner_phone,
            c.name client_name, c.business_name, c.email client_email, c.phone client_phone, c.pan_number client_pan, c.address client_address
     FROM wl_requests r JOIN partners p ON p.id = r.partner_id LEFT JOIN wl_clients c ON c.id = r.client_id
     WHERE r.id = ?`, [req.params.id]);
  if (!r) throw new HttpError(404, 'Request not found.');
  r.documents = await q('SELECT id, original_name, mime_type, size, uploaded_by, created_at FROM wl_documents WHERE request_id = ? ORDER BY id DESC', [r.id]);
  res.json(r);
}));

router.patch('/requests/:id', ah(async (req, res) => {
  const r = await one('SELECT r.*, p.email partner_email, p.name partner_name FROM wl_requests r JOIN partners p ON p.id = r.partner_id WHERE r.id = ?', [req.params.id]);
  if (!r) throw new HttpError(404, 'Request not found.');
  const data = pick(req.body, ['status', 'admin_notes', 'quoted_price', 'priority']);
  if (data.status && !['received', 'documents_pending', 'in_progress', 'submitted_to_govt', 'completed', 'cancelled'].includes(data.status)) throw new HttpError(400, 'Invalid status.');
  if (Object.keys(data).length) await q('UPDATE wl_requests SET ? WHERE id = ?', [data, r.id]);
  if (data.status && data.status !== r.status) {
    sendMail({ to: r.partner_email, subject: `Order ${r.order_no}: ${label(data.status)}`, html: `<p>Hi ${r.partner_name},</p><p>Your order <b>${r.order_no}</b> (${r.service}) is now <b>${label(data.status)}</b>.</p>${data.admin_notes ? `<p>Note: ${data.admin_notes}</p>` : ''}` });
  }
  res.json({ message: 'Request updated.' });
}));

router.post('/requests/:id/documents', upload.array('documents', 10), ah(async (req, res) => {
  const r = await one('SELECT id FROM wl_requests WHERE id = ?', [req.params.id]);
  if (!r) throw new HttpError(404, 'Request not found.');
  if (!req.files?.length) throw new HttpError(400, 'Please choose at least one file.');
  await saveDocs(r.id, req.files, 'admin');
  res.json({ message: 'Documents uploaded.' });
}));

router.get('/documents/:id', ah(async (req, res) => {
  const doc = await one('SELECT * FROM wl_documents WHERE id = ?', [req.params.id]);
  if (!doc) throw new HttpError(404, 'Document not found.');
  sendStoredFile(res, doc);
}));

/* ---------------- Website enquiries ---------------- */

router.get('/enquiries', ah(async (req, res) => {
  const { status, search } = req.query;
  const where = []; const params = [];
  if (status) { where.push('status = ?'); params.push(status); }
  if (search) { where.push('(name LIKE ? OR phone LIKE ? OR email LIKE ? OR service LIKE ?)'); params.push(...Array(4).fill(like(search))); }
  res.json(await q(`SELECT enquiries.*, (SELECT COUNT(*) FROM enquiry_documents d WHERE d.enquiry_id = enquiries.id) documents,
    (SELECT COALESCE(SUM(p.amount), 0) FROM payments p WHERE p.enquiry_id = enquiries.id AND p.status = 'paid') paid FROM enquiries ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY id DESC`, params));
}));

router.patch('/enquiries/:id', ah(async (req, res) => {
  const data = pick(req.body, ['status', 'admin_notes', 'amount_due']);
  if (data.status && !['new', 'contacted', 'converted', 'closed'].includes(data.status)) throw new HttpError(400, 'Invalid status.');
  if ('amount_due' in data) {
    const n = data.amount_due === '' || data.amount_due === null ? null : Math.round(Number(data.amount_due) * 100) / 100;
    if (n !== null && !(n >= 1 && n <= 10000000)) throw new HttpError(400, 'Amount must be between ₹1 and ₹1,00,00,000.');
    data.amount_due = n;
  }
  const before = await one('SELECT * FROM enquiries WHERE id = ?', [req.params.id]);
  if (!before) throw new HttpError(404, 'Enquiry not found.');
  if (Object.keys(data).length) await q('UPDATE enquiries SET ? WHERE id = ?', [data, before.id]);
  // Tell the customer automatically when the status really changes.
  let sent = null;
  if (data.status && data.status !== before.status && req.body.notify !== false) sent = await notifyStatusChange(before, data.status);
  const told = sent ? [sent.email && 'email', sent.whatsapp && 'WhatsApp'].filter(Boolean) : [];
  res.json({ message: told.length ? `Enquiry updated. Customer notified by ${told.join(' & ')}.` : 'Enquiry updated.' });
}));

router.delete('/enquiries/:id', ah(async (req, res) => {
  await deleteEnquiry(req.params.id);
  res.json({ message: 'Enquiry deleted.' });
}));

// Payments on a request
router.get('/enquiries/:id/payments', ah(async (req, res) => {
  res.json(await listPayments(req.params.id));
}));

// Documents exchanged with a customer on their request
router.get('/enquiries/:id/documents', ah(async (req, res) => {
  res.json(await listEnquiryDocs(req.params.id));
}));

const customerEnquiry = ah(async (req, res, next) => {
  req.enquiry = await one('SELECT * FROM enquiries WHERE id = ? AND customer_id IS NOT NULL', [req.params.id]);
  if (!req.enquiry) throw new HttpError(404, 'This enquiry has no customer account.');
  next();
});

router.post('/enquiries/:id/documents', customerEnquiry, upload.array('documents', 10), ah(async (req, res) => {
  const e = req.enquiry;
  await saveEnquiryDocs(e.id, req.files, 'admin');
  sendMail({ to: e.email, subject: `New document for your request #${e.id}`, html: `<p>Hi ${escapeHtml(e.name)},</p><p>We have added ${req.files.length} document(s) to your request for <b>${escapeHtml(e.service)}</b>. Please log in to your RegisterNow account and open My Requests to download.</p><p>— Team RegisterNow</p>` });
  res.json({ message: 'Documents shared with the customer.' });
}));

router.get('/enquiry-documents/:id', ah(async (req, res) => {
  const doc = await one('SELECT * FROM enquiry_documents WHERE id = ?', [req.params.id]);
  if (!doc) throw new HttpError(404, 'Document not found.');
  sendStoredFile(res, doc);
}));

/* ---------------- Partner enquiries (support tickets) ---------------- */

router.get('/partner-enquiries', ah(async (req, res) => {
  const params = []; let where = '';
  if (req.query.status) { where = 'WHERE e.status = ?'; params.push(req.query.status); }
  res.json(await q(
    `SELECT e.*, p.name partner_name, p.phone partner_phone, p.type partner_type, p.email partner_email
     FROM partner_enquiries e JOIN partners p ON p.id = e.partner_id ${where} ORDER BY e.id DESC`, params));
}));

router.patch('/partner-enquiries/:id', ah(async (req, res) => {
  const e = await one('SELECT e.*, p.email partner_email, p.name partner_name FROM partner_enquiries e JOIN partners p ON p.id = e.partner_id WHERE e.id = ?', [req.params.id]);
  if (!e) throw new HttpError(404, 'Enquiry not found.');
  const data = pick(req.body, ['reply', 'status']);
  if (data.status && !['open', 'answered', 'closed'].includes(data.status)) throw new HttpError(400, 'Invalid status.');
  if (data.reply) { data.replied_at = new Date(); if (!data.status) data.status = 'answered'; }
  await q('UPDATE partner_enquiries SET ? WHERE id = ?', [data, e.id]);
  if (data.reply) sendMail({ to: e.partner_email, subject: `Re: ${e.subject}`, html: `<p>Hi ${e.partner_name},</p><p>${String(data.reply).replace(/</g, '&lt;').replace(/\n/g, '<br>')}</p><p>— Team RegisterNow</p>` });
  res.json({ message: 'Enquiry updated.' });
}));

/* ---------------- Services (website content) ---------------- */

const SERVICE_FIELDS = ['slug', 'title', 'category', 'icon', 'short_desc', 'description', 'price_from', 'timeline', 'is_active', 'sort_order'];

function serviceData(body) {
  const data = pick(body, SERVICE_FIELDS);
  if (data.slug) data.slug = String(data.slug).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (body.features !== undefined) data.features = JSON.stringify(toList(body.features));
  if (body.documents !== undefined) data.documents = JSON.stringify(toList(body.documents));
  if (data.is_active !== undefined) data.is_active = data.is_active === true || data.is_active === 'true' || data.is_active === 1 || data.is_active === '1' ? 1 : 0;
  return data;
}
const toList = (v) => (Array.isArray(v) ? v : String(v || '').split('\n')).map((s) => String(s).trim()).filter(Boolean);

router.get('/services', ah(async (_req, res) => {
  res.json((await q('SELECT * FROM services ORDER BY sort_order, id')).map(parseService));
}));

router.post('/services', ah(async (req, res) => {
  required(req.body, { title: 'Title', category: 'Category' });
  const data = serviceData({ slug: req.body.slug || req.body.title, ...req.body });
  if (!data.slug) data.slug = serviceData({ slug: req.body.title }).slug;
  if (await one('SELECT id FROM services WHERE slug = ?', [data.slug])) throw new HttpError(409, 'A service with this URL slug already exists.');
  const r = await q('INSERT INTO services SET ?', [data]);
  res.status(201).json({ id: r.insertId, message: 'Service created.' });
}));

router.put('/services/:id', ah(async (req, res) => {
  const data = serviceData(req.body);
  if (data.slug && await one('SELECT id FROM services WHERE slug = ? AND id <> ?', [data.slug, req.params.id])) throw new HttpError(409, 'A service with this URL slug already exists.');
  await q('UPDATE services SET ? WHERE id = ?', [data, req.params.id]);
  res.json({ message: 'Service updated.' });
}));

router.delete('/services/:id', ah(async (req, res) => {
  await q('DELETE FROM services WHERE id = ?', [req.params.id]);
  res.json({ message: 'Service deleted.' });
}));

/* ---------------- Articles / blog ---------------- */

const ARTICLE_FIELDS = ['slug', 'title', 'excerpt', 'content', 'category', 'cover_image', 'author', 'is_published', 'is_featured', 'published_at'];
const slugify = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 180);
const flag = (v) => (v === true || v === 'true' || v === 1 || v === '1' ? 1 : 0);

function articleData(body) {
  const data = pick(body, ARTICLE_FIELDS);
  if (data.slug !== undefined) data.slug = slugify(data.slug);
  if (data.is_published !== undefined) data.is_published = flag(data.is_published);
  if (data.is_featured !== undefined) data.is_featured = flag(data.is_featured);
  if (data.published_at !== undefined) {
    const d = data.published_at ? new Date(data.published_at) : new Date();
    if (Number.isNaN(d.getTime())) throw new HttpError(400, 'Please enter a valid publish date.');
    data.published_at = d;
  }
  if (data.content) data.read_minutes = Math.max(1, Math.round(String(data.content).split(/\s+/).length / 200));
  return data;
}

router.get('/articles', ah(async (_req, res) => {
  res.json(await q('SELECT * FROM articles ORDER BY published_at DESC, id DESC'));
}));

router.post('/articles', ah(async (req, res) => {
  required(req.body, { title: 'Title', content: 'Article text' });
  const data = articleData({ ...req.body, slug: req.body.slug || req.body.title });
  if (!data.slug) throw new HttpError(400, 'Please enter a URL slug.');
  if (!data.published_at) data.published_at = new Date();
  if (await one('SELECT id FROM articles WHERE slug = ?', [data.slug])) throw new HttpError(409, 'An article with this URL slug already exists.');
  const r = await q('INSERT INTO articles SET ?', [data]);
  res.status(201).json({ id: r.insertId, message: data.is_published === 0 ? 'Draft saved.' : 'Article published.' });
}));

router.put('/articles/:id', ah(async (req, res) => {
  const data = articleData(req.body);
  if (data.slug === '') throw new HttpError(400, 'Please enter a URL slug.');
  if (data.title === null || data.content === null) throw new HttpError(400, 'Title and article text are required.');
  if (data.slug && await one('SELECT id FROM articles WHERE slug = ? AND id <> ?', [data.slug, req.params.id])) throw new HttpError(409, 'An article with this URL slug already exists.');
  if (!Object.keys(data).length) return res.json({ message: 'Nothing to update.' });
  await q('UPDATE articles SET ? WHERE id = ?', [data, req.params.id]);
  res.json({ message: 'Article updated.' });
}));

router.delete('/articles/:id', ah(async (req, res) => {
  await q('DELETE FROM articles WHERE id = ?', [req.params.id]);
  res.json({ message: 'Article deleted.' });
}));

/* ---------------- Customers ---------------- */

router.get('/customers', ah(async (req, res) => {
  const where = [];
  const params = [];
  if (req.query.search) { where.push('(c.name LIKE ? OR c.email LIKE ? OR c.phone LIKE ?)'); params.push(like(req.query.search), like(req.query.search), like(req.query.search)); }
  res.json(await q(`SELECT c.id, c.name, c.email, c.phone, c.city, c.signup_method, c.is_active, c.last_login_at, c.created_at,
      (SELECT COUNT(*) FROM enquiries e WHERE e.customer_id = c.id) requests
    FROM customers c ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY c.id DESC`, params));
}));

router.patch('/customers/:id', ah(async (req, res) => {
  await q('UPDATE customers SET is_active = ? WHERE id = ?', [flag(req.body.is_active), req.params.id]);
  res.json({ message: flag(req.body.is_active) ? 'Customer account enabled.' : 'Customer account disabled.' });
}));

/* ---------------- Site content ---------------- */

router.put('/content', ah(async (req, res) => {
  const entries = Object.entries(req.body || {}).filter(([k]) => /^[a-z0-9_]{1,80}$/.test(k));
  if (entries.some(([, v]) => Buffer.byteLength(String(v ?? '')) > 60000)) throw new HttpError(400, 'This text is too long to save.');
  for (const [k, v] of entries) {
    await q('INSERT INTO site_content (content_key, content_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE content_value = VALUES(content_value)', [k, clean(String(v ?? ''))]);
  }
  res.json({ message: 'Website content saved.' });
}));

router.post('/images', uploadImage.single('image'), ah(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Please choose a photo.');
  res.status(201).json({ name: req.file.filename });
}));

/* ---------------- Reports ---------------- */

router.get('/reports', ah(async (req, res) => {
  const from = /^\d{4}-\d{2}-\d{2}$/.test(req.query.from || '') ? req.query.from : '2000-01-01';
  const to = /^\d{4}-\d{2}-\d{2}$/.test(req.query.to || '') ? req.query.to : '2999-12-31';
  const range = [from, `${to} 23:59:59`];

  const enquiriesByStatus = await q('SELECT status label, COUNT(*) value FROM enquiries WHERE created_at BETWEEN ? AND ? GROUP BY status', range);
  const enquiriesByService = await q("SELECT COALESCE(service,'Not specified') label, COUNT(*) value FROM enquiries WHERE created_at BETWEEN ? AND ? GROUP BY service ORDER BY value DESC LIMIT 10", range);
  const leadsByStatus = await q('SELECT status label, COUNT(*) value FROM referral_leads WHERE created_at BETWEEN ? AND ? GROUP BY status', range);
  const requestsByService = await q('SELECT service label, COUNT(*) value FROM wl_requests WHERE created_at BETWEEN ? AND ? GROUP BY service ORDER BY value DESC LIMIT 10', range);
  const requestsByStatus = await q('SELECT status label, COUNT(*) value FROM wl_requests WHERE created_at BETWEEN ? AND ? GROUP BY status', range);
  const partnerPerformance = await q(
    `SELECT p.id, p.name, p.type, p.city,
       COUNT(DISTINCT l.id) leads,
       COUNT(DISTINCT CASE WHEN l.status = 'converted' THEN l.id END) converted,
       COALESCE(SUM(CASE WHEN l.status = 'converted' THEN l.deal_value END),0) business_value,
       COALESCE(SUM(CASE WHEN l.commission_status = 'paid' THEN l.commission_amount END),0) commission_paid,
       COALESCE(SUM(CASE WHEN l.commission_status IN ('pending','approved') THEN l.commission_amount END),0) commission_due,
       (SELECT COUNT(*) FROM wl_requests r WHERE r.partner_id = p.id AND r.created_at BETWEEN ? AND ?) wl_requests
     FROM partners p LEFT JOIN referral_leads l ON l.partner_id = p.id AND l.created_at BETWEEN ? AND ?
     WHERE p.status = 'approved'
     GROUP BY p.id ORDER BY business_value DESC, wl_requests DESC`, [...range, ...range]);

  res.json({ from, to, enquiriesByStatus, enquiriesByService, leadsByStatus, requestsByService, requestsByStatus, partnerPerformance });
}));

export default router;

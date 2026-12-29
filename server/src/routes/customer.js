import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { q, one } from '../db.js';
import { ah, required, checkPhone, clean, HttpError } from '../utils/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { upload, sendStoredFile, deleteStoredFile } from '../utils/upload.js';
import { listEnquiryDocs, saveEnquiryDocs } from '../utils/enquiryDocs.js';
import { notifyAdmin, detailsTable } from '../utils/mailer.js';
import { razorpayReady, razorpayKeyId, createOrder, validSignature } from '../utils/razorpay.js';
import { listPayments, paidTotal, balanceDue, markPaid } from '../utils/payments.js';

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
  res.json(await q(`SELECT e.id, e.service, e.message, e.status, e.created_at,
      (SELECT COUNT(*) FROM enquiry_documents d WHERE d.enquiry_id = e.id) documents
    FROM enquiries e WHERE e.customer_id = ? ORDER BY e.id DESC`, [req.user.id]));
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

/* ---------------- Request documents ---------------- */

const uploadLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, message: { message: 'Too many uploads. Please try again later.' } });

// Runs before the upload, so files are only accepted for the customer's own open request.
const ownRequest = ah(async (req, res, next) => {
  req.enquiry = await one('SELECT id, service, message, status, amount_due, created_at FROM enquiries WHERE id = ? AND customer_id = ?', [req.params.id, req.user.id]);
  if (!req.enquiry) throw new HttpError(404, 'Request not found.');
  next();
});
const openOnly = (req, res, next) => next(req.enquiry.status === 'closed' ? new HttpError(400, 'This request is closed. Please raise a new request.') : undefined);

router.get('/requests/:id', ownRequest, ah(async (req, res) => {
  const e = req.enquiry;
  res.json({
    ...e, documents: await listEnquiryDocs(e.id),
    paid: await paidTotal(e.id), balance: await balanceDue(e), payments: await listPayments(e.id), online_payment: razorpayReady(),
  });
}));

/* ---------------- Online payment (Razorpay) ---------------- */

const payLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message: { message: 'Too many payment attempts. Please try again later.' } });

router.post('/requests/:id/pay', payLimiter, ownRequest, openOnly, ah(async (req, res) => {
  const e = req.enquiry;
  const amount = await balanceDue(e);
  if (!(amount >= 1)) throw new HttpError(400, 'There is nothing to pay on this request right now.');
  const c = req.customer;
  const order = await createOrder({ amount, receipt: `req-${e.id}-${Date.now()}`.slice(0, 40), notes: { request: String(e.id), customer: String(c.id) } });
  await q('INSERT INTO payments SET ?', [{
    enquiry_id: e.id, customer_id: c.id, service: e.service, amount, gateway_order_id: order.id,
    customer_name: c.name, customer_email: c.email, customer_phone: c.phone,
  }]);
  res.json({ key: razorpayKeyId(), order_id: order.id, amount: order.amount, currency: order.currency, name: c.name, email: c.email, phone: c.phone || '', description: e.service || `Request #${e.id}` });
}));

router.post('/payments/verify', payLimiter, ah(async (req, res) => {
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body;
  const own = await one('SELECT id FROM payments WHERE gateway_order_id = ? AND customer_id = ?', [String(orderId || ''), req.user.id]);
  if (!own || !validSignature(orderId, paymentId, signature)) throw new HttpError(400, 'Payment could not be verified. If money was deducted, it will be confirmed shortly or refunded.');
  const p = await markPaid(orderId, String(paymentId));
  res.json({ message: `Payment received. Receipt ${p.receipt_no}.`, payment_id: p.id });
}));

// Receipt (only paid payments of this customer)
router.get('/payments/:id', ah(async (req, res) => {
  const p = await one("SELECT * FROM payments WHERE id = ? AND customer_id = ? AND status = 'paid'", [req.params.id, req.user.id]);
  if (!p) throw new HttpError(404, 'Receipt not found.');
  res.json(p);
}));

router.post('/requests/:id/documents', uploadLimiter, ownRequest, openOnly, upload.array('documents', 10), ah(async (req, res) => {
  await saveEnquiryDocs(req.enquiry.id, req.files, 'customer');
  notifyAdmin(`Documents uploaded for request #${req.enquiry.id}`, detailsTable({ Customer: req.customer.name, Phone: req.customer.phone, Service: req.enquiry.service, Files: req.files.length }));
  res.json({ message: 'Documents uploaded.' });
}));

const ownDocument = async (req) => {
  const doc = await one(`SELECT d.*, e.status FROM enquiry_documents d JOIN enquiries e ON e.id = d.enquiry_id
    WHERE d.id = ? AND e.customer_id = ?`, [req.params.id, req.user.id]);
  if (!doc) throw new HttpError(404, 'Document not found.');
  return doc;
};

router.get('/documents/:id', ah(async (req, res) => {
  sendStoredFile(res, await ownDocument(req));
}));

router.delete('/documents/:id', ah(async (req, res) => {
  const doc = await ownDocument(req);
  if (doc.uploaded_by !== 'customer' || doc.status === 'closed') throw new HttpError(403, 'This document cannot be deleted.');
  await q('DELETE FROM enquiry_documents WHERE id = ?', [doc.id]);
  deleteStoredFile(doc.stored_name);
  res.json({ message: 'Document deleted.' });
}));

export default router;

import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { q, one } from '../db.js';
import { ah, required, checkEmail, checkPhone, clean, HttpError } from '../utils/validate.js';
import { notifyAdmin, sendMail, detailsTable } from '../utils/mailer.js';

const router = Router();
const formLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message: { message: 'Too many submissions. Please try again later.' } });

export const parseService = (s) => ({
  ...s,
  features: safeJson(s.features),
  documents: safeJson(s.documents),
  is_active: !!s.is_active,
});
function safeJson(v) {
  try { return v ? JSON.parse(v) : []; } catch { return []; }
}

// Site content (key/value) used across the website
router.get('/content', ah(async (_req, res) => {
  const rows = await q('SELECT content_key, content_value FROM site_content');
  res.json(Object.fromEntries(rows.map((r) => [r.content_key, r.content_value])));
}));

router.get('/services', ah(async (req, res) => {
  const params = [];
  let sql = 'SELECT * FROM services WHERE is_active = 1';
  if (req.query.category) { sql += ' AND category = ?'; params.push(req.query.category); }
  sql += ' ORDER BY sort_order, id';
  res.json((await q(sql, params)).map(parseService));
}));

router.get('/services/:slug', ah(async (req, res) => {
  const s = await one('SELECT * FROM services WHERE slug = ? AND is_active = 1', [req.params.slug]);
  if (!s) throw new HttpError(404, 'Service not found.');
  res.json(parseService(s));
}));

// Articles / blog
const ARTICLE_LIST = 'id, slug, title, excerpt, category, cover_image, author, read_minutes, is_featured, views, published_at';
router.get('/articles', ah(async (req, res) => {
  const where = ['is_published = 1', 'published_at <= NOW()'];
  const params = [];
  if (req.query.category) { where.push('category = ?'); params.push(String(req.query.category)); }
  if (req.query.q) { where.push('(title LIKE ? OR excerpt LIKE ?)'); params.push(`%${String(req.query.q).trim()}%`, `%${String(req.query.q).trim()}%`); }
  const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 100);
  const rows = await q(`SELECT ${ARTICLE_LIST} FROM articles WHERE ${where.join(' AND ')} ORDER BY is_featured DESC, published_at DESC LIMIT ${limit}`, params);
  const cats = await q('SELECT category, COUNT(*) n FROM articles WHERE is_published = 1 AND published_at <= NOW() GROUP BY category ORDER BY category');
  res.json({ articles: rows, categories: cats });
}));

router.get('/articles/:slug', ah(async (req, res) => {
  const a = await one('SELECT * FROM articles WHERE slug = ? AND is_published = 1 AND published_at <= NOW()', [req.params.slug]);
  if (!a) throw new HttpError(404, 'Article not found.');
  await q('UPDATE articles SET views = views + 1 WHERE id = ?', [a.id]);
  const related = await q(`SELECT ${ARTICLE_LIST} FROM articles WHERE is_published = 1 AND published_at <= NOW() AND id <> ? ORDER BY (category = ?) DESC, published_at DESC LIMIT 3`, [a.id, a.category]);
  res.json({ article: { ...a, views: a.views + 1 }, related });
}));

// Google reviews of the business (Places API). Needs GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID.
// Cached for 6 hours so the site stays fast and the Google bill stays tiny.
let reviewsCache = { at: 0, data: null };
router.get('/reviews', ah(async (_req, res) => {
  const key = process.env.GOOGLE_PLACES_API_KEY; const place = process.env.GOOGLE_PLACE_ID;
  if (!key || !place) return res.json({ enabled: false });
  if (reviewsCache.data && Date.now() - reviewsCache.at < 6 * 3600 * 1000) return res.json(reviewsCache.data);
  try {
    const r = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(place)}`, {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'displayName,rating,userRatingCount,googleMapsUri,reviews' },
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) throw new Error(`Places API ${r.status}`);
    const p = await r.json();
    const data = {
      enabled: true, name: p.displayName?.text, rating: p.rating, total: p.userRatingCount, url: p.googleMapsUri,
      reviews: (p.reviews || []).filter((v) => v.text?.text).map((v) => ({
        name: v.authorAttribution?.displayName, photo: v.authorAttribution?.photoUri, profile: v.authorAttribution?.uri,
        rating: v.rating, text: v.text.text, when: v.relativePublishTimeDescription,
      })),
    };
    reviewsCache = { at: Date.now(), data };
    res.json(data);
  } catch (err) {
    console.error('[reviews]', err.message);
    res.json(reviewsCache.data || { enabled: false });
  }
}));

// Website enquiries (contact page, service pages, home callback form)
router.post('/enquiries', formLimiter, ah(async (req, res) => {
  const b = req.body;
  required(b, { name: 'Name', phone: 'Phone' });
  checkPhone(b.phone);
  checkEmail(b.email, true);
  const data = {
    name: clean(b.name), email: clean(b.email) || null, phone: clean(b.phone),
    service: clean(b.service) || null, message: clean(b.message) || null,
    source: ['contact', 'service', 'home', 'whatsapp', 'partner-page', 'coworking'].includes(b.source) ? b.source : 'contact',
  };
  const r = await q('INSERT INTO enquiries SET ?', [data]);
  notifyAdmin(`New enquiry from ${data.name}`, detailsTable({ Name: data.name, Phone: data.phone, Email: data.email, Service: data.service, Message: data.message, Source: data.source }));
  res.status(201).json({ id: r.insertId, message: 'Thank you! Our expert will call you shortly.' });
}));

// Partner application (referral / white-label)
router.post('/partners/register', formLimiter, ah(async (req, res) => {
  const b = req.body;
  if (!['referral', 'whitelabel', 'coworking'].includes(b.type)) throw new HttpError(400, 'Please choose a partnership type.');
  // Co-working spaces are referral partners with their own program label.
  const program = b.type === 'coworking' ? 'coworking' : null;
  const type = program ? 'referral' : b.type;
  required(b, { name: 'Full name', email: 'Email', phone: 'Phone', city: 'City', password: 'Password' });
  checkEmail(b.email);
  checkPhone(b.phone);
  if (String(b.password).length < 6) throw new HttpError(400, 'Password must be at least 6 characters.');
  if (b.type === 'whitelabel') required(b, { company: 'Firm / company name' });
  if (program) required(b, { company: 'Co-working space name' });

  const email = clean(b.email).toLowerCase();
  if (await one('SELECT id FROM partners WHERE email = ?', [email])) {
    throw new HttpError(409, 'An application with this email already exists. Please log in instead.');
  }
  const data = {
    type, program, name: clean(b.name), email, phone: clean(b.phone),
    company: clean(b.company) || null, profession: clean(b.profession) || null,
    city: clean(b.city), state: clean(b.state) || null, address: clean(b.address) || null,
    gst_number: clean(b.gst_number) || null, pan_number: clean(b.pan_number) || null,
    experience_years: b.experience_years ? Number(b.experience_years) : null,
    message: clean(b.message) || null,
    password_hash: await bcrypt.hash(String(b.password), 10),
  };
  const r = await q('INSERT INTO partners SET ?', [data]);
  const label = program ? 'Co-Working Space' : type === 'referral' ? 'Referral' : 'White-Label';
  notifyAdmin(`New ${label} partner application: ${data.name}`, detailsTable({ Name: data.name, Email: data.email, Phone: data.phone, Company: data.company, City: data.city, Profession: data.profession }));
  sendMail({
    to: email,
    subject: `We received your ${label} Partner application`,
    html: `<p>Hi ${data.name.replace(/[<>]/g, '')},</p><p>Thank you for applying to become a RegisterNow ${label} Partner. Our partnership team will review your application within 1–2 working days. You'll be able to log in to the partner portal once it is approved.</p><p>— Team RegisterNow</p>`,
  });
  res.status(201).json({ id: r.insertId, message: 'Application submitted! We will review it and get back to you within 1–2 working days.' });
}));

export default router;

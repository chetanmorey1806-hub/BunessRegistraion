export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s-]{7,18}$/;

export const clean = (v) => (typeof v === 'string' ? v.trim() : v);

/** Throws HttpError(400) for the first missing field. */
export function required(body, fields) {
  for (const [key, label] of Object.entries(fields)) {
    const v = clean(body[key]);
    if (v === undefined || v === null || v === '') throw new HttpError(400, `${label} is required.`);
  }
}

export function checkEmail(email, optional = false) {
  if (optional && !email) return;
  if (!EMAIL_RE.test(String(email || ''))) throw new HttpError(400, 'Please enter a valid email address.');
}

export function checkPhone(phone) {
  if (!PHONE_RE.test(String(phone || ''))) throw new HttpError(400, 'Please enter a valid phone number.');
}

/** Pick only allowed keys from body (undefined values are dropped). */
export function pick(body, keys) {
  const out = {};
  for (const k of keys) if (body[k] !== undefined) out[k] = clean(body[k]) === '' ? null : clean(body[k]);
  return out;
}

/** Wrap async route handlers so errors reach the error middleware. */
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

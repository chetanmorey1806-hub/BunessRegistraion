// Razorpay online payments (https://razorpay.com/docs/api/orders/).
// Turned on by RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env (test keys start with rzp_test_).
import crypto from 'node:crypto';
import { HttpError } from './validate.js';

export const razorpayReady = () => !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
export const razorpayKeyId = () => process.env.RAZORPAY_KEY_ID || '';

/** Creates an order on Razorpay. amount is in rupees. */
export async function createOrder({ amount, receipt, notes }) {
  if (!razorpayReady()) throw new HttpError(503, 'Online payment is not available yet. Please contact us to pay.');
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');
  let res;
  try {
    res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: Math.round(amount * 100), currency: 'INR', receipt, notes }),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new HttpError(502, 'Could not reach the payment gateway. Please try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.id) {
    console.error('[razorpay] order failed:', res.status, data?.error?.description);
    throw new HttpError(502, 'Could not start the payment. Please try again.');
  }
  return data;
}

/** True when Razorpay's signature proves the payment belongs to the order. */
export function validSignature(orderId, paymentId, signature) {
  if (!razorpayReady() || !orderId || !paymentId || !signature) return false;
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest('hex');
  const a = Buffer.from(expected); const b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Webhook body signature (X-Razorpay-Signature), using RAZORPAY_WEBHOOK_SECRET. */
export function validWebhook(rawBody, signature) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected); const b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Shared payment bookkeeping: what is still due on a request, and marking an order paid.
import { q, one, pool } from '../db.js';
import { notifyPayment } from './notify.js';

export const listPayments = (enquiryId) =>
  q('SELECT id, amount, status, receipt_no, gateway_payment_id, created_at, paid_at FROM payments WHERE enquiry_id = ? ORDER BY id DESC', [enquiryId]);

export async function paidTotal(enquiryId) {
  const r = await one("SELECT COALESCE(SUM(amount), 0) total FROM payments WHERE enquiry_id = ? AND status = 'paid'", [enquiryId]);
  return Number(r.total);
}

/** Balance still to pay (never below 0). */
export async function balanceDue(enquiry) {
  if (enquiry.amount_due == null) return 0;
  return Math.max(0, Math.round((Number(enquiry.amount_due) - (await paidTotal(enquiry.id))) * 100) / 100);
}

/**
 * Marks an order paid exactly once (the browser callback and the webhook may both arrive).
 * Returns the payment row, or null if the order is unknown.
 */
export async function markPaid(orderId, paymentId) {
  const conn = await pool.getConnection();
  let payment; let changed = false;
  try {
    await conn.beginTransaction();
    const [[p]] = await conn.query('SELECT * FROM payments WHERE gateway_order_id = ? FOR UPDATE', [orderId]);
    if (!p) { await conn.rollback(); return null; }
    if (p.status !== 'paid') {
      const receipt = `RN-${new Date().getFullYear()}-${String(p.id).padStart(5, '0')}`;
      await conn.query("UPDATE payments SET status = 'paid', gateway_payment_id = ?, receipt_no = ?, paid_at = NOW() WHERE id = ?", [paymentId, receipt, p.id]);
      changed = true;
    }
    await conn.commit();
    [[payment]] = await conn.query('SELECT * FROM payments WHERE id = ?', [p.id]);
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
  if (changed) {
    const e = await one('SELECT * FROM enquiries WHERE id = ?', [payment.enquiry_id]);
    if (e) notifyPayment(e, payment).catch(() => {});
  }
  return payment;
}

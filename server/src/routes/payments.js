// Razorpay webhook: confirms payments even if the customer closed the browser before returning.
// Set the webhook URL to https://<your-server>/api/payments/razorpay-webhook (event: payment.captured)
// and put its secret in RAZORPAY_WEBHOOK_SECRET.
import { validWebhook } from '../utils/razorpay.js';
import { markPaid } from '../utils/payments.js';

export async function razorpayWebhook(req, res) {
  try {
    if (!validWebhook(req.body, req.get('x-razorpay-signature'))) return res.status(400).json({ message: 'Invalid signature.' });
    const event = JSON.parse(req.body.toString('utf8'));
    const pay = event?.payload?.payment?.entity;
    if ((event.event === 'payment.captured' || event.event === 'order.paid') && pay?.order_id) await markPaid(pay.order_id, pay.id);
    res.json({ ok: true });
  } catch (err) {
    console.error('[razorpay:webhook]', err.message);
    res.status(500).json({ message: 'Webhook error.' });
  }
}

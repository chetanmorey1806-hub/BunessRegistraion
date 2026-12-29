/*
 * Automatic customer updates when a request changes status or a payment is received.
 *
 * Email: sent whenever the customer has an email and SMTP is set up (see mailer.js).
 * WhatsApp: sent automatically only when the WhatsApp Cloud API (Meta) is set up:
 *   WHATSAPP_CLOUD_TOKEN, WHATSAPP_PHONE_NUMBER_ID and an approved template
 *   WHATSAPP_STATUS_TEMPLATE (default "request_status_update", body {{1}} name, {{2}} service, {{3}} status).
 * Each automatic WhatsApp is paid for from the WhatsApp wallet, like manual sends.
 * Nothing here ever throws: a failed message must not stop the status change.
 */
import { sendMail, escapeHtml } from './mailer.js';
import { normalizeNumber, recordMessage } from './whatsappWallet.js';

const STATUS_TEXT = {
  new: 'Received',
  contacted: 'Expert assigned',
  converted: 'Work in progress',
  closed: 'Completed / closed',
};
export const statusText = (s) => STATUS_TEXT[s] || s;

// CLIENT_URL may list several origins (comma separated); links use the first one.
const site = () => (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim().replace(/\/$/, '');

export const whatsappAutoReady = () => !!(process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);

/** Sends an approved WhatsApp template through the Cloud API and charges the wallet. */
async function sendWhatsAppTemplate({ to, params, purpose, partyId, partyName, refNo, preview }) {
  if (!whatsappAutoReady() || !to) return { sent: false, reason: 'not-configured' };
  let number;
  try { number = normalizeNumber(to); } catch { return { sent: false, reason: 'bad-number' }; }
  try {
    const version = process.env.WHATSAPP_API_VERSION || 'v21.0';
    const res = await fetch(`https://graph.facebook.com/${version}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.WHATSAPP_CLOUD_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp', to: number, type: 'template',
        template: {
          name: process.env.WHATSAPP_STATUS_TEMPLATE || 'request_status_update',
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG || 'en' },
          components: [{ type: 'body', parameters: params.map((text) => ({ type: 'text', text: String(text).slice(0, 200) })) }],
        },
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      console.error('[whatsapp:auto] failed:', res.status, (await res.text()).slice(0, 300));
      return { sent: false, reason: 'api-error' };
    }
    await recordMessage({ to: number, partyType: 'enquiry', partyId, partyName, purpose, refNo, message: preview, channel: 'cloud-api' });
    return { sent: true };
  } catch (err) {
    console.error('[whatsapp:auto] failed:', err.message);
    return { sent: false, reason: 'error' };
  }
}

/** e = enquiry row (id, name, email, phone, service). */
export async function notifyStatusChange(e, status) {
  const label = statusText(status);
  const service = e.service || 'your service';
  const link = `${site()}/account/requests/${e.id}`;
  const out = { email: false, whatsapp: false };
  if (e.email) {
    sendMail({
      to: e.email,
      subject: `Request #${e.id}: ${label}`,
      html: `<div style="font-family:Arial,sans-serif;font-size:14px;color:#1e1b4b">
        <p>Hi ${escapeHtml(e.name)},</p>
        <p>Your request for <b>${escapeHtml(service)}</b> is now: <b style="color:#5a3fdc">${escapeHtml(label)}</b>.</p>
        ${e.customer_id ? `<p><a href="${link}" style="display:inline-block;background:#5a3fdc;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none">View your request</a></p>` : ''}
        <p>Questions? Just reply to this email or call us.</p><p>— Team RegisterNow</p></div>`,
    });
    out.email = true;
  }
  const wa = await sendWhatsAppTemplate({
    to: e.phone, params: [e.name, service, label], purpose: 'status_update', partyId: e.id, partyName: e.name, refNo: `Request #${e.id}`,
    preview: `Hello ${e.name}, your RegisterNow request for ${service} is now: ${label}.`,
  });
  out.whatsapp = wa.sent;
  return out;
}

/** Payment receipt by email (and WhatsApp when set up). p = payment row with receipt_no, amount. */
export async function notifyPayment(e, p) {
  if (e.email) {
    sendMail({
      to: e.email,
      subject: `Payment received — receipt ${p.receipt_no}`,
      html: `<div style="font-family:Arial,sans-serif;font-size:14px;color:#1e1b4b">
        <p>Hi ${escapeHtml(e.name)},</p>
        <p>We have received your payment of <b>₹${Number(p.amount).toLocaleString('en-IN')}</b> for <b>${escapeHtml(e.service || 'your service')}</b>.</p>
        <p>Receipt no: <b>${escapeHtml(p.receipt_no)}</b>. You can download the receipt from <a href="${site()}/account/requests/${e.id}">your account</a>.</p>
        <p>— Team RegisterNow</p></div>`,
    });
  }
  await sendWhatsAppTemplate({
    to: e.phone, params: [e.name, e.service || 'your service', `Payment of Rs ${p.amount} received (${p.receipt_no})`],
    purpose: 'payment', partyId: e.id, partyName: e.name, refNo: p.receipt_no,
    preview: `Hello ${e.name}, we received your payment of ₹${p.amount} (${p.receipt_no}).`,
  });
}

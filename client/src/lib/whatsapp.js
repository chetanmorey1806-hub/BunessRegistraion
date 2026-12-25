/** WhatsApp helpers shared by the send dialog, the wallet and the templates pages. */

/** Fired after every send / recharge so the wallet balance in the header refreshes at once. */
export const WALLET_CHANGED = 'wa-wallet:changed';
export const walletChanged = () => window.dispatchEvent(new Event(WALLET_CHANGED));

/** What a message was for, in plain words. */
export const PURPOSE_LABELS = {
  enquiry_followup: 'Enquiry follow-up',
  partner_approved: 'Partner approved',
  partner_update: 'Partner application update',
  lead_update: 'Lead status update',
  commission_paid: 'Commission paid',
  order_update: 'Order status update',
  documents_pending: 'Documents pending',
  support_reply: 'Support ticket reply',
  general: 'General',
};
export const PURPOSES = Object.keys(PURPOSE_LABELS);

export const PURPOSE_COLORS = {
  enquiry_followup: 'bg-sky-100 text-sky-700',
  partner_approved: 'bg-emerald-100 text-emerald-700',
  partner_update: 'bg-violet-100 text-violet-700',
  lead_update: 'bg-indigo-100 text-indigo-700',
  commission_paid: 'bg-amber-100 text-amber-800',
  order_update: 'bg-blue-100 text-blue-700',
  documents_pending: 'bg-orange-100 text-orange-700',
  support_reply: 'bg-pink-100 text-pink-700',
  general: 'bg-slate-100 text-slate-600',
};

/** Blanks a template can use, with what they mean (shown on the templates page). */
export const PLACEHOLDERS = [
  ['name', 'Name of the person receiving the message'],
  ['service', 'Service name'],
  ['status', 'Current status'],
  ['customer', 'Customer / client name (leads & orders)'],
  ['order_no', 'White-label order number'],
  ['amount', 'Amount, e.g. commission'],
  ['ref_no', 'Payment / reference number'],
  ['partner_type', 'Referral or White-Label'],
  ['subject', 'Support ticket subject'],
  ['reply', 'Your reply to the ticket'],
  ['admin_name', 'Your name (the admin sending it)'],
  ['company_phone', 'RegisterNow phone number'],
  ['login_link', 'Partner portal login link'],
];

/** Replace {{key}} with vars[key]; blanks without a value are left as they are. */
export function fillTemplate(body, vars = {}) {
  return String(body || '').replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => {
    const v = vars[k];
    return v === undefined || v === null || v === '' ? m : String(v);
  });
}

/** The {{blanks}} still left in a message. */
export const blanksIn = (text) => [...new Set((String(text).match(/\{\{\s*\w+\s*\}\}/g) || []).map((b) => b.replace(/\s/g, '')))];

export const fmtPhone = (n) => {
  const d = String(n || '').replace(/\D/g, '');
  return d.length === 12 && d.startsWith('91') ? `+91 ${d.slice(2, 7)} ${d.slice(7)}` : d ? `+${d}` : '—';
};

export const inr2 = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(n || 0));

/** Fri, 25 Dec 2026 · 12:04:05 pm */
export function fmtWhen(v) {
  if (!v) return '—';
  const d = new Date(String(v).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return String(v);
  return {
    date: d.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }),
    time: d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }),
  };
}

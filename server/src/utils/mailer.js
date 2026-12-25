import nodemailer from 'nodemailer';

let transporter = null;
if (process.env.SMTP_HOST) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
}

export const mailReady = !!transporter;

export const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Build a simple HTML table from an object of label -> value. */
export function detailsTable(obj) {
  const rows = Object.entries(obj)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `<tr><td style="padding:6px 12px;color:#555"><b>${escapeHtml(k)}</b></td><td style="padding:6px 12px">${escapeHtml(v)}</td></tr>`)
    .join('');
  return `<table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">${rows}</table>`;
}

/** Fire-and-forget email. Never throws — failures are logged. */
export async function sendMail({ to, subject, html }) {
  if (!to) return;
  if (!transporter) {
    console.log(`[mail:console] To: ${to} | Subject: ${subject}`);
    return;
  }
  try {
    await transporter.sendMail({ from: process.env.MAIL_FROM || 'RegisterNow <no-reply@registernow.in>', to, subject, html });
  } catch (err) {
    console.error('[mail] failed:', err.message);
  }
}

export const notifyAdmin = (subject, html) => sendMail({ to: process.env.ADMIN_NOTIFY_EMAIL, subject, html });

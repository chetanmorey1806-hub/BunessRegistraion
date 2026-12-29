/*
 * The WhatsApp Wallet.
 *
 * Every WhatsApp message sent from the admin panel is kept in `whatsapp_messages`
 * (to whom, their name, when, what for, what it said, who sent it) and paid for
 * from the wallet: one debit of PRICE (default ₹0.20) per message in
 * `whatsapp_wallet_txns`. The wallet opens with ₹30,000 (schema.sql).
 * The balance is always credits − debits, read fresh, never stored on its own.
 *
 * A send is refused, before WhatsApp opens, when the wallet cannot pay for it.
 */
import { pool, one } from '../db.js';
import { HttpError } from './validate.js';

export const PRICE = Number(process.env.WHATSAPP_MESSAGE_PRICE) > 0 ? Number(process.env.WHATSAPP_MESSAGE_PRICE) : 0.2;

const BALANCE_SQL = `SELECT COALESCE(SUM(CASE WHEN kind = 'credit' THEN amount ELSE -amount END), 0) AS balance
                       FROM whatsapp_wallet_txns`;

const round2 = (n) => Math.round(Number(n) * 100) / 100;

export async function balance(conn) {
  const [rows] = await (conn || pool).query(BALANCE_SQL);
  return round2(rows[0]?.balance || 0);
}

/** "919876543210" from "+91 98765-43210" / "9876543210". Throws if it is not a usable number. */
export function normalizeNumber(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (d.length === 10) d = `91${d}`;
  if (d.length < 11 || d.length > 15) throw new HttpError(400, 'Please enter a valid WhatsApp number (10-digit mobile or with country code).');
  return d;
}

export const waLink = (number, text) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

/** Run fn while holding the wallet lock, so two sends at once cannot overspend. */
async function withWalletLock(fn) {
  const conn = await pool.getConnection();
  try {
    const [[l]] = await conn.query("SELECT GET_LOCK('registernow_wa_wallet', 10) AS ok");
    if (!l?.ok) throw new HttpError(503, 'The WhatsApp wallet is busy. Please try again.');
    try {
      await conn.beginTransaction();
      const out = await fn(conn);
      await conn.commit();
      return out;
    } catch (e) {
      await conn.rollback().catch(() => {});
      throw e;
    } finally {
      await conn.query("SELECT RELEASE_LOCK('registernow_wa_wallet')").catch(() => {});
    }
  } finally {
    conn.release();
  }
}

/**
 * Keeps one sent message and takes its price off the wallet, together.
 * m = { to, partyType, partyId, partyName, purpose, templateId, refNo, message, sentBy }
 */
export async function recordMessage(m) {
  const admin = m.sentBy ? await one('SELECT name FROM admins WHERE id = ?', [m.sentBy]) : null;
  return withWalletLock(async (conn) => {
    const before = await balance(conn);
    if (before < PRICE) {
      throw new HttpError(402, `WhatsApp wallet balance is ₹${before.toFixed(2)} — not enough to send a message (₹${PRICE.toFixed(2)} each). Please recharge the wallet.`);
    }
    const [r] = await conn.query(
      `INSERT INTO whatsapp_messages
         (to_number, party_type, party_id, party_name, purpose, template_id, ref_no, message, channel, cost, sent_by, sent_by_name)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [m.to, m.partyType || 'other', m.partyId || null, m.partyName || null, m.purpose || 'general', m.templateId || null,
        m.refNo || null, m.message, m.channel || 'wa.me', PRICE, m.sentBy || null, admin?.name || null],
    );
    await conn.query(
      `INSERT INTO whatsapp_wallet_txns (kind, amount, message_id, note, created_by) VALUES ('debit', ?, ?, ?, ?)`,
      [PRICE, r.insertId, `WhatsApp to ${m.partyName ? `${m.partyName} ` : ''}(+${m.to})${m.refNo ? ` — ${m.refNo}` : ''}`.slice(0, 255), m.sentBy || null],
    );
    return { id: r.insertId, cost: PRICE, balance: round2(before - PRICE) };
  });
}

/** Adds money to the wallet. */
export async function recharge(amount, note, by) {
  const value = round2(amount);
  if (!(value >= 1 && value <= 1000000)) throw new HttpError(400, 'Recharge amount must be between ₹1 and ₹10,00,000.');
  return withWalletLock(async (conn) => {
    await conn.query(`INSERT INTO whatsapp_wallet_txns (kind, amount, note, created_by) VALUES ('credit', ?, ?, ?)`,
      [value, String(note || 'Wallet recharge').slice(0, 255), by || null]);
    return { balance: await balance(conn) };
  });
}

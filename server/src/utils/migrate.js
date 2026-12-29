// Small, safe schema upgrades for databases created by an older version.
import { one, pool, q } from '../db.js';
import { CATALOG, CATEGORY_NAMES } from './serviceCatalog.js';
import { MORE_ARTICLES } from './articleSeed.js';

async function ensureColumn(table, column, definition) {
  const exists = await one(
    'SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?',
    [table, column],
  );
  if (!exists) await q(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
}

/** Runs a data change once per database, all or nothing, and remembers that it is done. */
async function once(name, work) {
  await q('CREATE TABLE IF NOT EXISTS app_migrations (name VARCHAR(80) PRIMARY KEY, done_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)');
  if (await one('SELECT 1 FROM app_migrations WHERE name = ?', [name])) return;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await work(conn);
    await conn.query('INSERT INTO app_migrations (name) VALUES (?)', [name]);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

/** Moves services from the 4 old categories to the 8 new ones and adds the missing sub-services. */
async function addServiceCatalog(conn) {
  const [registration, gst, incomeTax, accounting, roc, licences] = CATEGORY_NAMES;
  const move = (to, from, extra = '') => conn.query(`UPDATE services SET category = ? WHERE category = ? ${extra}`, [to, from]);
  await move(registration, 'Business Registration');
  await move(gst, 'Taxation', "AND (slug LIKE '%gst%' OR title LIKE '%gst%')");
  await move(incomeTax, 'Taxation');
  await move(accounting, 'Compliance', "AND (slug LIKE '%account%' OR slug LIKE '%book%')");
  await move(roc, 'Compliance');
  await move(licences, 'Licenses & IP');

  for (const s of CATALOG) {
    if (s.isNew) {
      const { isNew, ...row } = s;
      await conn.query('INSERT IGNORE INTO services SET ?', [row]);
    } else {
      // Existing service: keep its text, price and visibility; rename only if the title is still the default.
      await conn.query('UPDATE services SET category = ?, sort_order = ?, title = IF(title = ?, ?, title) WHERE slug = ?',
        [s.category, s.sort_order, s.from || s.title, s.title, s.slug]);
    }
  }
}

/** Adds the 9th category (virtual office) to a database that already has the first 8. */
async function addVirtualOffice(conn) {
  for (const s of CATALOG.filter((x) => x.category === CATEGORY_NAMES[8])) {
    const { isNew, ...row } = s;
    await conn.query('INSERT IGNORE INTO services SET ?', [row]);
  }
}

/** Adds Public Limited Company and puts Private, Public, LLP and Partnership first in their category. */
async function addPublicLimited(conn) {
  for (const s of CATALOG.filter((x) => x.category === CATEGORY_NAMES[0])) {
    if (s.isNew) {
      const { isNew, ...row } = s;
      await conn.query('INSERT IGNORE INTO services SET ?', [row]);
    }
    await conn.query('UPDATE services SET sort_order = ? WHERE slug = ?', [s.sort_order, s.slug]);
  }
}

export async function migrate() {
  await ensureColumn('enquiries', 'customer_id', 'INT NULL, ADD INDEX idx_enquiries_customer (customer_id)');
  // New home page headline; a headline edited in Admin is left alone.
  await q("UPDATE site_content SET content_value = ? WHERE content_key = 'hero_title' AND content_value = ?", [
    'Start. Register. Manage. Grow. — Everything Your Business Needs, All in One Place.',
    'Start, Register & Grow Your Business — The Right Way',
  ]);

  const category = await one(
    "SELECT DATA_TYPE type FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'services' AND COLUMN_NAME = 'category'",
  );
  if (category?.type === 'enum') await q('ALTER TABLE services MODIFY category VARCHAR(80) NOT NULL');
  await once('service-catalog-8-categories', addServiceCatalog);
  await once('service-catalog-virtual-office', addVirtualOffice);
  await once('service-public-limited-company', addPublicLimited);
  await once('articles-batch-2', async (conn) => {
    for (const { days_ago: d, ...a } of MORE_ARTICLES) {
      await conn.query('INSERT IGNORE INTO articles SET ?, published_at = NOW() - INTERVAL ? DAY', [{ ...a, author: 'Team RegisterNow', is_published: 1 }, d]);
    }
  });
  // GST registration now promises approval in 2 working hours (only if the old default is still there).
  await q("UPDATE services SET timeline = '2 working hours' WHERE slug = 'gst-registration' AND timeline = '3–7 working days'");
  // Co-working spaces join as referral partners; `program` tells them apart.
  await ensureColumn('partners', 'program', "VARCHAR(30) NULL AFTER type");

  // Forgot password
  await q(`CREATE TABLE IF NOT EXISTS password_resets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role ENUM('customer','partner','admin') NOT NULL,
    user_id INT NOT NULL,
    token_hash CHAR(64) NOT NULL UNIQUE,   -- only a hash is stored, never the link itself
    expires_at DATETIME NOT NULL,
    used_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_resets_user (role, user_id)
  )`);
  for (const table of ['customers', 'partners', 'admins']) await ensureColumn(table, 'password_changed_at', 'DATETIME NULL');

  // Documents on customer service requests
  await q(`CREATE TABLE IF NOT EXISTS enquiry_documents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    enquiry_id INT NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    stored_name VARCHAR(255) NOT NULL,
    mime_type VARCHAR(120),
    size INT,
    uploaded_by ENUM('customer','admin') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (enquiry_id) REFERENCES enquiries(id) ON DELETE CASCADE
  )`);

  // Online payments (Razorpay). Kept even if the request is deleted: they are money records.
  await ensureColumn('enquiries', 'amount_due', 'DECIMAL(10,2) NULL');
  await q(`CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    enquiry_id INT NOT NULL,
    customer_id INT NOT NULL,
    service VARCHAR(160),
    amount DECIMAL(10,2) NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'INR',
    status ENUM('created','paid','failed') NOT NULL DEFAULT 'created',
    gateway_order_id VARCHAR(60) NOT NULL UNIQUE,
    gateway_payment_id VARCHAR(60) NULL,
    receipt_no VARCHAR(30) NULL UNIQUE,
    customer_name VARCHAR(120),
    customer_email VARCHAR(160),
    customer_phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    paid_at DATETIME NULL,
    INDEX idx_payments_enquiry (enquiry_id),
    INDEX idx_payments_customer (customer_id)
  )`);
}

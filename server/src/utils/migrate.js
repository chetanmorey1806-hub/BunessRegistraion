// Small, safe schema upgrades for databases created by an older version.
import { one, q } from '../db.js';

async function ensureColumn(table, column, definition) {
  const exists = await one(
    'SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?',
    [table, column],
  );
  if (!exists) await q(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
}

export async function migrate() {
  await ensureColumn('enquiries', 'customer_id', 'INT NULL, ADD INDEX idx_enquiries_customer (customer_id)');
}

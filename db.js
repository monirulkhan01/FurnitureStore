const fs = require('node:fs');
const path = require('node:path');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(path.join(dataDir, 'uploads'), { recursive: true });

const db = new Database(path.join(dataDir, 'furnistore.sqlite'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(`
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'business', 'customer')),
    customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL
  );
  CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    sku TEXT NOT NULL UNIQUE,
    price REAL NOT NULL CHECK (price >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS stock_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    inventory_id INTEGER NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
    change INTEGER NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    original_name TEXT NOT NULL,
    stored_name TEXT NOT NULL UNIQUE,
    mime_type TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

const customerCount = db.prepare('SELECT COUNT(*) AS count FROM customers').get().count;
if (customerCount === 0) {
  const seed = db.transaction(() => {
    const addCustomer = db.prepare('INSERT INTO customers (name, email, phone, address) VALUES (?, ?, ?, ?)');
    const customer = addCustomer.run('Nusrat Jahan', 'nusrat@example.com', '+880 1712-345678', 'Dhanmondi, Dhaka');
    const addItem = db.prepare('INSERT INTO inventory (name, category, sku, price, stock) VALUES (?, ?, ?, ?, ?)');
    const items = [
      ['আরাম চেয়ার', 'Seating', 'FR-CH-001', 12500, 12],
      ['আকাশি সোফা', 'Living room', 'FR-SF-014', 48500, 4],
      ['ওক ডাইনিং টেবিল', 'Dining', 'FR-TB-032', 32000, 7],
      ['নকশি বুকশেলফ', 'Storage', 'FR-SH-008', 18500, 2]
    ];
    const addHistory = db.prepare('INSERT INTO stock_history (inventory_id, change, note) VALUES (?, ?, ?)');
    for (const item of items) {
      const result = addItem.run(...item);
      addHistory.run(result.lastInsertRowid, item[4], 'Opening stock');
    }
    const addUser = db.prepare('INSERT INTO users (username, password_hash, role, customer_id) VALUES (?, ?, ?, ?)');
    for (const [username, role, customerId] of [
      ['admin', 'admin', null],
      ['business', 'business', null],
      ['nusrat', 'customer', customer.lastInsertRowid]
    ]) {
      addUser.run(username, bcrypt.hashSync('demo123', 10), role, customerId);
    }
  });
  seed();
}

module.exports = db;

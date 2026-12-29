const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const session = require('express-session');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const db = require('./db');
const translate = require('./i18n');

const app = express();
const port = Number(process.env.PORT) || 3000;
const uploadDir = path.join(__dirname, 'data', 'uploads');
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (_req, file, callback) => callback(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
  }),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    const allowed = new Set(['application/pdf', 'image/jpeg', 'image/png', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']);
    callback(allowed.has(file.mimetype) ? null : new Error('Unsupported file type'), allowed.has(file.mimetype));
  }
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'replace-this-session-secret-before-deploying',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 8 * 60 * 60 * 1000 }
}));

app.use((req, res, next) => {
  if (['bn', 'en'].includes(req.query.lang)) req.session.language = req.query.lang;
  res.locals.lang = req.session.language || 'bn';
  res.locals.t = (key) => translate(res.locals.lang, key);
  res.locals.user = req.session.user || null;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  next();
});

function requireAuth(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}
function requireStaff(req, res, next) {
  if (!['admin', 'business'].includes(req.session.user?.role)) return res.status(403).render('error', { title: res.locals.t('accessDenied'), message: res.locals.t('accessDenied') });
  next();
}
function flash(req, key) { req.session.flash = key; }
function isCustomerAllowed(user, customerId) { return user.role !== 'customer' || user.customer_id === Number(customerId); }

app.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('login', { error: req.query.error === '1' });
});
app.post('/login', (req, res) => {
  const account = db.prepare('SELECT * FROM users WHERE username = ?').get(String(req.body.username || '').trim());
  if (!account || !bcrypt.compareSync(String(req.body.password || ''), account.password_hash)) return res.redirect('/login?error=1');
  req.session.regenerate((error) => {
    if (error) return res.status(500).send('Could not start session');
    req.session.user = { id: account.id, username: account.username, role: account.role, customer_id: account.customer_id };
    res.redirect('/');
  });
});
app.post('/logout', requireAuth, (req, res) => req.session.destroy(() => res.redirect('/login')));

app.get('/', requireAuth, (req, res) => {
  const stats = {
    items: db.prepare('SELECT COUNT(*) AS count FROM inventory').get().count,
    units: db.prepare('SELECT COALESCE(SUM(stock), 0) AS count FROM inventory').get().count,
    customers: db.prepare('SELECT COUNT(*) AS count FROM customers').get().count,
    lowStock: db.prepare('SELECT COUNT(*) AS count FROM inventory WHERE stock <= 3').get().count
  };
  const recent = db.prepare(`SELECT h.*, i.name AS product FROM stock_history h JOIN inventory i ON i.id = h.inventory_id ORDER BY h.id DESC LIMIT 6`).all();
  res.render('dashboard', { stats, recent });
});

app.get('/inventory', requireAuth, (req, res) => {
  const search = String(req.query.q || '').trim();
  const products = search
    ? db.prepare('SELECT * FROM inventory WHERE name LIKE ? OR sku LIKE ? OR category LIKE ? ORDER BY name').all(`%${search}%`, `%${search}%`, `%${search}%`)
    : db.prepare('SELECT * FROM inventory ORDER BY name').all();
  const history = db.prepare(`SELECT h.*, i.name AS product FROM stock_history h JOIN inventory i ON i.id = h.inventory_id ORDER BY h.id DESC LIMIT 10`).all();
  res.render('inventory', { products, history, search });
});
app.post('/inventory', requireAuth, requireStaff, (req, res) => {
  const { name, category, sku } = req.body;
  const price = Number(req.body.price);
  const stock = Number.parseInt(req.body.stock, 10);
  if (!name?.trim() || !category?.trim() || !sku?.trim() || !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
    req.session.flash = 'invalidInput'; return res.redirect('/inventory');
  }
  try {
    const result = db.prepare('INSERT INTO inventory (name, category, sku, price, stock) VALUES (?, ?, ?, ?, ?)').run(name.trim(), category.trim(), sku.trim(), price, stock);
    if (stock > 0) db.prepare('INSERT INTO stock_history (inventory_id, change, note) VALUES (?, ?, ?)').run(result.lastInsertRowid, stock, 'Opening stock');
    flash(req, 'productSaved');
  } catch { flash(req, 'invalidInput'); }
  res.redirect('/inventory');
});
app.post('/inventory/:id/stock', requireAuth, requireStaff, (req, res) => {
  const item = db.prepare('SELECT * FROM inventory WHERE id = ?').get(Number(req.params.id));
  const change = Number.parseInt(req.body.change, 10);
  if (!item || !Number.isInteger(change) || change === 0 || item.stock + change < 0) {
    flash(req, 'invalidInput'); return res.redirect('/inventory');
  }
  const updateStock = db.transaction(() => {
    db.prepare('UPDATE inventory SET stock = stock + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(change, item.id);
    db.prepare('INSERT INTO stock_history (inventory_id, change, note) VALUES (?, ?, ?)').run(item.id, change, String(req.body.note || '').trim().slice(0, 180));
  });
  updateStock();
  flash(req, 'stockSaved');
  res.redirect('/inventory');
});

app.get('/customers', requireAuth, (req, res) => {
  const customers = req.session.user.role === 'customer'
    ? db.prepare('SELECT * FROM customers WHERE id = ?').all(req.session.user.customer_id)
    : db.prepare('SELECT * FROM customers ORDER BY name').all();
  res.render('customers', { customers });
});
app.post('/customers', requireAuth, requireStaff, (req, res) => {
  const { name, email, phone, address } = req.body;
  if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(email || '')) {
    flash(req, 'invalidInput'); return res.redirect('/customers');
  }
  try {
    db.prepare('INSERT INTO customers (name, email, phone, address) VALUES (?, ?, ?, ?)').run(name.trim(), email.trim().toLowerCase(), String(phone || '').trim(), String(address || '').trim());
    flash(req, 'customerSaved');
  } catch { flash(req, 'invalidInput'); }
  res.redirect('/customers');
});

app.get('/documents', requireAuth, (req, res) => {
  const isCustomer = req.session.user.role === 'customer';
  const customers = isCustomer
    ? db.prepare('SELECT * FROM customers WHERE id = ?').all(req.session.user.customer_id)
    : db.prepare('SELECT * FROM customers ORDER BY name').all();
  const documents = isCustomer
    ? db.prepare('SELECT d.*, c.name AS customer_name FROM documents d JOIN customers c ON c.id = d.customer_id WHERE d.customer_id = ? ORDER BY d.id DESC').all(req.session.user.customer_id)
    : db.prepare('SELECT d.*, c.name AS customer_name FROM documents d JOIN customers c ON c.id = d.customer_id ORDER BY d.id DESC').all();
  res.render('documents', { customers, documents });
});
app.post('/documents', requireAuth, upload.single('document'), (req, res) => {
  const customerId = req.session.user.role === 'customer' ? req.session.user.customer_id : Number(req.body.customer_id);
  if (!req.file || !customerId || !isCustomerAllowed(req.session.user, customerId) || !db.prepare('SELECT id FROM customers WHERE id = ?').get(customerId)) {
    if (req.file) fs.unlinkSync(req.file.path);
    flash(req, 'invalidInput'); return res.redirect('/documents');
  }
  db.prepare('INSERT INTO documents (customer_id, original_name, stored_name, mime_type) VALUES (?, ?, ?, ?)')
    .run(customerId, path.basename(req.file.originalname).slice(0, 200), req.file.filename, req.file.mimetype);
  flash(req, 'documentSaved');
  res.redirect('/documents');
});
app.get('/documents/:id/download', requireAuth, (req, res) => {
  const document = db.prepare('SELECT * FROM documents WHERE id = ?').get(Number(req.params.id));
  if (!document) return res.status(404).render('error', { title: res.locals.t('notFound'), message: res.locals.t('notFound') });
  if (!isCustomerAllowed(req.session.user, document.customer_id)) return res.status(403).render('error', { title: res.locals.t('accessDenied'), message: res.locals.t('accessDenied') });
  const filePath = path.join(uploadDir, path.basename(document.stored_name));
  if (!fs.existsSync(filePath)) return res.status(404).render('error', { title: res.locals.t('notFound'), message: res.locals.t('notFound') });
  res.download(filePath, document.original_name);
});

app.use((error, req, res, _next) => {
  if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
  const status = error instanceof multer.MulterError ? 400 : 500;
  req.session.flash = error instanceof multer.MulterError || error.message === 'Unsupported file type' ? 'invalidInput' : 'unknownError';
  res.redirect(req.get('referer') || (req.session.user ? '/' : '/login'));
  if (status === 500) console.error(error);
});

app.listen(port, () => console.log(`FurniStore listening on http://localhost:${port}`));

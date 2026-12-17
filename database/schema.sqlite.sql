-- ==========================================================
-- Tooti Nini (طوطی نی نی) - SQLite Local Fallback Schema
-- ==========================================================

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL DEFAULT '',
  email TEXT UNIQUE,
  phone TEXT UNIQUE,
  password_hash TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user', 'admin')),
  is_active INTEGER NOT NULL DEFAULT 1,
  cash_balance INTEGER NOT NULL DEFAULT 0,
  gift_balance INTEGER NOT NULL DEFAULT 0,
  gift_rule_json TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS otp_codes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  phone TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  used_at INTEGER,
  ip_address TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_otp_phone_exp ON otp_codes(phone, expires_at);

CREATE TABLE IF NOT EXISTS rate_limits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bucket_key TEXT NOT NULL UNIQUE,
  hits INTEGER NOT NULL DEFAULT 1,
  window_start INTEGER NOT NULL,
  blocked_until INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  cat TEXT NOT NULL DEFAULT 'food',
  bird TEXT NOT NULL DEFAULT 'general',
  price INTEGER NOT NULL DEFAULT 0,
  old_price INTEGER NOT NULL DEFAULT 0,
  img TEXT NOT NULL DEFAULT '',
  badge TEXT NOT NULL DEFAULT '',
  stock INTEGER NOT NULL DEFAULT 10,
  installment_enabled INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  short_desc TEXT,
  full_json TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  course_type TEXT NOT NULL DEFAULT 'course' CHECK(course_type IN ('course', 'mini')),
  name TEXT NOT NULL,
  cat TEXT NOT NULL DEFAULT 'parrot',
  level TEXT NOT NULL DEFAULT 'begin',
  price INTEGER NOT NULL DEFAULT 0,
  old_price INTEGER NOT NULL DEFAULT 0,
  img TEXT NOT NULL DEFAULT '',
  sessions INTEGER NOT NULL DEFAULT 0,
  hours REAL NOT NULL DEFAULT 0.0,
  rating REAL NOT NULL DEFAULT 5.0,
  students INTEGER NOT NULL DEFAULT 0,
  teacher TEXT NOT NULL DEFAULT '',
  badge TEXT NOT NULL DEFAULT '',
  installment_enabled INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  short_desc TEXT,
  full_json TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  cat TEXT NOT NULL DEFAULT '',
  topic TEXT NOT NULL DEFAULT '',
  bird_type TEXT NOT NULL DEFAULT 'all',
  breed TEXT NOT NULL DEFAULT '',
  date_fa TEXT NOT NULL DEFAULT '',
  date_long TEXT NOT NULL DEFAULT '',
  read_time TEXT NOT NULL DEFAULT '',
  published_ts INTEGER NOT NULL DEFAULT 0,
  views INTEGER NOT NULL DEFAULT 0,
  featured INTEGER NOT NULL DEFAULT 0,
  img TEXT NOT NULL DEFAULT '',
  alt_text TEXT NOT NULL DEFAULT '',
  html_content TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS saved_articles (
  user_id INTEGER NOT NULL,
  article_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, article_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  course_id TEXT NOT NULL,
  license_code TEXT NOT NULL DEFAULT '',
  order_id TEXT,
  granted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, course_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  order_type TEXT NOT NULL DEFAULT 'shop' CHECK(order_type IN ('shop', 'course', 'mixed')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'preparing', 'shipped', 'done', 'cancel')),
  status_text TEXT NOT NULL DEFAULT 'در صف بررسی',
  date_fa TEXT NOT NULL DEFAULT '',
  subtotal INTEGER NOT NULL DEFAULT 0,
  discount_amount INTEGER NOT NULL DEFAULT 0,
  discount_code TEXT NOT NULL DEFAULT '',
  wallet_cash_used INTEGER NOT NULL DEFAULT 0,
  wallet_gift_used INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 0,
  pay_method TEXT NOT NULL DEFAULT 'آنلاین',
  gateway_name TEXT NOT NULL DEFAULT 'bank',
  installment_months INTEGER NOT NULL DEFAULT 0,
  installment_rate REAL NOT NULL DEFAULT 0.0,
  ship_cost INTEGER NOT NULL DEFAULT 0,
  ship_company TEXT NOT NULL DEFAULT '',
  ship_label TEXT NOT NULL DEFAULT '',
  track_code TEXT NOT NULL DEFAULT '',
  ship_date TEXT NOT NULL DEFAULT '',
  receiver TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  address TEXT,
  is_read INTEGER NOT NULL DEFAULT 0,
  refunded_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT NOT NULL,
  item_type TEXT NOT NULL DEFAULT 'shop' CHECK(item_type IN ('shop', 'course')),
  item_id TEXT NOT NULL,
  name TEXT NOT NULL,
  img TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL DEFAULT 0,
  old_price INTEGER NOT NULL DEFAULT 0,
  qty INTEGER NOT NULL DEFAULT 1,
  href TEXT NOT NULL DEFAULT '',
  license_code TEXT NOT NULL DEFAULT '',
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS wallet_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  amount INTEGER NOT NULL,
  balance_type TEXT NOT NULL DEFAULT 'cash' CHECK(balance_type IN ('cash', 'gift')),
  action_type TEXT NOT NULL CHECK(action_type IN ('topup', 'gift', 'spend', 'refund', 'admin_adjust')),
  description TEXT NOT NULL DEFAULT '',
  ref_id TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS discounts (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE,
  title TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'percent' CHECK(kind IN ('percent', 'amount', 'wallet_gift')),
  value INTEGER NOT NULL DEFAULT 0,
  min_cart_enabled INTEGER NOT NULL DEFAULT 0,
  min_cart_amount INTEGER NOT NULL DEFAULT 0,
  scope TEXT NOT NULL DEFAULT 'all' CHECK(scope IN ('all', 'cats', 'items', 'users')),
  scope_targets_json TEXT,
  display_modes_json TEXT,
  page_targets_json TEXT,
  style_json TEXT,
  once_per_phone INTEGER NOT NULL DEFAULT 1,
  show_every_refresh INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  expires_at INTEGER,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS discount_usages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  discount_id TEXT NOT NULL,
  user_id INTEGER,
  phone TEXT NOT NULL,
  order_id TEXT,
  used_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (discount_id, phone),
  FOREIGN KEY (discount_id) REFERENCES discounts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  topic TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS site_settings (
  setting_key TEXT PRIMARY KEY,
  setting_value_json TEXT NOT NULL,
  is_public INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id INTEGER,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL DEFAULT '',
  target_id TEXT NOT NULL DEFAULT '',
  details_json TEXT,
  ip_address TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

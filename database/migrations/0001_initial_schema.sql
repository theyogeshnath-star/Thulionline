-- THULI (thuli.online) — Initial Cloudflare D1 (SQLite) Schema
-- Migration: 0001_initial_schema.sql
-- Rules:
--   - All monetary values are integer paise (e.g., 25000 = INR 250.00).
--   - All timestamps are ISO-8601 UTC TEXT (e.g., '2026-12-19T00:00:00.000Z').
--   - Foreign keys are strictly enforced.

PRAGMA foreign_keys = ON;

-- 1. Products
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  volume_ml INTEGER NOT NULL CHECK (volume_ml > 0),
  price_paise INTEGER NOT NULL CHECK (price_paise > 0),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  disclaimer TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 2. Inventory (1:1 with products)
CREATE TABLE IF NOT EXISTS inventory (
  product_id TEXT PRIMARY KEY REFERENCES products(id) ON DELETE RESTRICT,
  available_qty INTEGER NOT NULL DEFAULT 0 CHECK (available_qty >= 0),
  reserved_qty INTEGER NOT NULL DEFAULT 0 CHECK (reserved_qty >= 0),
  updated_at TEXT NOT NULL
);

-- 3. Shipping Zones (e.g., Tamil Nadu PIN range)
CREATE TABLE IF NOT EXISTS shipping_zones (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  state TEXT NOT NULL,
  pin_start TEXT NOT NULL,
  pin_end TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
);

-- 4. Shipping Slabs (versioned per zone)
CREATE TABLE IF NOT EXISTS shipping_slabs (
  id TEXT PRIMARY KEY,
  zone_id TEXT NOT NULL REFERENCES shipping_zones(id) ON DELETE RESTRICT,
  min_qty INTEGER NOT NULL CHECK (min_qty > 0),
  max_qty INTEGER NOT NULL CHECK (max_qty >= min_qty),
  rate_paise INTEGER NOT NULL CHECK (rate_paise >= 0),
  rate_version TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
);

-- 5. Orders (independent payment_status and fulfillment_status state machines)
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  tracking_token TEXT NOT NULL UNIQUE,
  idempotency_key TEXT UNIQUE,
  subtotal_paise INTEGER NOT NULL CHECK (subtotal_paise >= 0),
  shipping_paise INTEGER NOT NULL CHECK (shipping_paise >= 0),
  total_paise INTEGER NOT NULL CHECK (total_paise >= 0 AND total_paise = subtotal_paise + shipping_paise),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('paytm_gateway', 'direct_upi')),
  payment_status TEXT NOT NULL CHECK (
    payment_status IN ('awaiting_payment', 'awaiting_verification', 'paid_verified', 'failed', 'refunded')
  ),
  fulfillment_status TEXT NOT NULL CHECK (
    fulfillment_status IN ('pending', 'packed', 'dispatched', 'delivered', 'cancelled')
  ),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 6. Inventory Reservations (time-bounded checkout holds)
CREATE TABLE IF NOT EXISTS inventory_reservations (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  order_id TEXT NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  status TEXT NOT NULL CHECK (status IN ('active', 'committed', 'released', 'expired')),
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- 7. Stock Movements (append-only inventory audit ledger)
CREATE TABLE IF NOT EXISTS stock_movements (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  order_id TEXT REFERENCES orders(id) ON DELETE SET NULL,
  delta INTEGER NOT NULL CHECK (delta != 0),
  movement_type TEXT NOT NULL CHECK (
    movement_type IN ('initial_seed', 'reserve', 'commit', 'release', 'expire', 'admin_adjustment')
  ),
  reason TEXT NOT NULL,
  actor_id TEXT,
  created_at TEXT NOT NULL
);

-- 8. Customer Delivery Details (1:1 with orders; PII isolated from public tracking)
CREATE TABLE IF NOT EXISTS customer_delivery_details (
  order_id TEXT PRIMARY KEY REFERENCES orders(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT,
  address_line TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pin_code TEXT NOT NULL,
  whatsapp_consent INTEGER NOT NULL DEFAULT 0 CHECK (whatsapp_consent IN (0, 1))
);

-- 9. Order Items (immutable price/product snapshot at order creation)
CREATE TABLE IF NOT EXISTS order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name_snapshot TEXT NOT NULL,
  volume_ml_snapshot INTEGER NOT NULL CHECK (volume_ml_snapshot > 0),
  unit_price_paise INTEGER NOT NULL CHECK (unit_price_paise > 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  line_total_paise INTEGER NOT NULL CHECK (line_total_paise > 0 AND line_total_paise = unit_price_paise * quantity)
);

-- 10. Payment Attempts
CREATE TABLE IF NOT EXISTS payment_attempts (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  method TEXT NOT NULL CHECK (method IN ('paytm_gateway', 'direct_upi')),
  provider TEXT NOT NULL,
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  status TEXT NOT NULL CHECK (
    status IN ('initiated', 'awaiting_verification', 'paid_verified', 'failed', 'refunded')
  ),
  provider_order_id TEXT,
  utr_reference TEXT UNIQUE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 11. Payment Events (webhook / callback / status API idempotency log)
CREATE TABLE IF NOT EXISTS payment_events (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  provider_event_id TEXT NOT NULL UNIQUE,
  event_type TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- 12. Invoices (strictly one immutable invoice per verified paid order)
CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE REFERENCES orders(id) ON DELETE RESTRICT,
  invoice_number TEXT NOT NULL UNIQUE,
  snapshot_json TEXT NOT NULL,
  issued_at TEXT NOT NULL
);

-- 13. Shipments (courier dispatch details)
CREATE TABLE IF NOT EXISTS shipments (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  courier_name TEXT NOT NULL,
  courier_tracking_id TEXT NOT NULL,
  courier_tracking_url TEXT,
  dispatched_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 14. Tracking Events (customer-safe status timeline)
CREATE TABLE IF NOT EXISTS tracking_events (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  note TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- 15. Notification Outbox (durable queue for Apps Script Gmail/PDF bridge)
CREATE TABLE IF NOT EXISTS notification_outbox (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  channel TEXT NOT NULL CHECK (channel IN ('email', 'whatsapp')),
  template TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'claimed', 'sent', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  last_error TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 16. Admin Users (allow-listed Google OIDC / dev synthetic admins)
CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'operator')),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL
);

-- 17. Admin Sessions (server-side HttpOnly session + CSRF token)
CREATE TABLE IF NOT EXISTS admin_sessions (
  id TEXT PRIMARY KEY,
  admin_user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  session_token_hash TEXT NOT NULL UNIQUE,
  csrf_token TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- 18. Audit Log (append-only security & operations trail)
CREATE TABLE IF NOT EXISTS audit_log (
  id TEXT PRIMARY KEY,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('system', 'customer', 'admin', 'webhook')),
  actor_id TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_orders_tracking_token ON orders(tracking_token);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_inventory_reservations_status_expires ON inventory_reservations(status, expires_at);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires_at ON admin_sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_audit_log_entity ON audit_log(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_payment_attempts_order_id ON payment_attempts(order_id);
CREATE INDEX IF NOT EXISTS idx_tracking_events_order_id ON tracking_events(order_id, created_at);
CREATE INDEX IF NOT EXISTS idx_notification_outbox_status ON notification_outbox(status, created_at);

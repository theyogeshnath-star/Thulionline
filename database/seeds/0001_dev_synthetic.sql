-- THULI (thuli.online) — Synthetic Development Seed
-- Seed: 0001_dev_synthetic.sql
-- Rules:
--   - Idempotent (INSERT OR IGNORE) for safe local re-runs.
--   - Strictly synthetic test data only; NEVER real customer PII or secrets.

PRAGMA foreign_keys = ON;

-- 1. Product: Authentic Aroma Hair Growth Oil (100 ml, INR 250 = 25000 paise)
INSERT OR IGNORE INTO products (
  id,
  slug,
  name,
  subtitle,
  volume_ml,
  price_paise,
  is_active,
  disclaimer,
  created_at,
  updated_at
) VALUES (
  'prod_authentic_aroma_100ml',
  'authentic-aroma',
  'Authentic Aroma Hair Growth Oil',
  'Traditional Tamil Nadu herbal infusion — 100 ml',
  100,
  25000,
  1,
  'For external cosmetic use only. Perform a patch test before use.',
  '2026-12-19T00:00:00.000Z',
  '2026-12-19T00:00:00.000Z'
);

-- 2. Inventory: 50 available, 0 reserved
INSERT OR IGNORE INTO inventory (
  product_id,
  available_qty,
  reserved_qty,
  updated_at
) VALUES (
  'prod_authentic_aroma_100ml',
  50,
  0,
  '2026-12-19T00:00:00.000Z'
);

-- Initial stock movement record
INSERT OR IGNORE INTO stock_movements (
  id,
  product_id,
  order_id,
  delta,
  movement_type,
  reason,
  actor_id,
  created_at
) VALUES (
  'mov_seed_001',
  'prod_authentic_aroma_100ml',
  NULL,
  50,
  'initial_seed',
  'Synthetic dev initial stock',
  'system',
  '2026-12-19T00:00:00.000Z'
);

-- 3. Shipping Zone: Tamil Nadu (600001–649999)
INSERT OR IGNORE INTO shipping_zones (
  id,
  name,
  state,
  pin_start,
  pin_end,
  is_active
) VALUES (
  'zone_tn',
  'Tamil Nadu',
  'Tamil Nadu',
  '600001',
  '649999',
  1
);

-- 4. Shipping Slab: 1–2 bottles = INR 60 (6000 paise), version tn-v1
INSERT OR IGNORE INTO shipping_slabs (
  id,
  zone_id,
  min_qty,
  max_qty,
  rate_paise,
  rate_version,
  is_active
) VALUES (
  'slab_tn_1_2',
  'zone_tn',
  1,
  2,
  6000,
  'tn-v1',
  1
);

-- 5. Synthetic Allow-Listed Dev Admin
INSERT OR IGNORE INTO admin_users (
  id,
  email,
  name,
  role,
  is_active,
  created_at
) VALUES (
  'admin_dev_owner',
  'owner@thuli.local',
  'THULI Dev Owner',
  'owner',
  1,
  '2026-12-19T00:00:00.000Z'
);

-- 6. Synthetic Sample Order 1: AA-DEMO-001 (paid_verified / pending)
INSERT OR IGNORE INTO orders (
  id,
  order_number,
  tracking_token,
  idempotency_key,
  subtotal_paise,
  shipping_paise,
  total_paise,
  payment_method,
  payment_status,
  fulfillment_status,
  created_at,
  updated_at
) VALUES (
  'ord_demo_001',
  'AA-DEMO-001',
  'trk_demo_001_opaque_token',
  'idem_demo_001',
  25000,
  6000,
  31000,
  'paytm_gateway',
  'paid_verified',
  'pending',
  '2026-12-19T09:00:00.000Z',
  '2026-12-19T09:02:00.000Z'
);

INSERT OR IGNORE INTO customer_delivery_details (
  order_id,
  customer_name,
  mobile,
  email,
  address_line,
  city,
  state,
  pin_code,
  whatsapp_consent
) VALUES (
  'ord_demo_001',
  'Sample Customer',
  '9000000001',
  'sample.customer@thuli.local',
  '12 Synthetic Test Street, Anna Nagar',
  'Chennai',
  'Tamil Nadu',
  '600001',
  1
);

INSERT OR IGNORE INTO order_items (
  id,
  order_id,
  product_id,
  product_name_snapshot,
  volume_ml_snapshot,
  unit_price_paise,
  quantity,
  line_total_paise
) VALUES (
  'oi_demo_001',
  'ord_demo_001',
  'prod_authentic_aroma_100ml',
  'Authentic Aroma Hair Growth Oil',
  100,
  25000,
  1,
  25000
);

INSERT OR IGNORE INTO payment_attempts (
  id,
  order_id,
  method,
  provider,
  amount_paise,
  status,
  provider_order_id,
  utr_reference,
  created_at,
  updated_at
) VALUES (
  'pay_demo_001',
  'ord_demo_001',
  'paytm_gateway',
  'paytm_mock',
  31000,
  'paid_verified',
  'PAYTM_DEMO_001',
  NULL,
  '2026-12-19T09:00:00.000Z',
  '2026-12-19T09:02:00.000Z'
);

INSERT OR IGNORE INTO invoices (
  id,
  order_id,
  invoice_number,
  snapshot_json,
  issued_at
) VALUES (
  'inv_demo_001',
  'ord_demo_001',
  'INV-2026-DEMO-001',
  '{"orderNumber":"AA-DEMO-001","subtotalPaise":25000,"shippingPaise":6000,"totalPaise":31000,"currency":"INR"}',
  '2026-12-19T09:02:00.000Z'
);

INSERT OR IGNORE INTO tracking_events (
  id,
  order_id,
  status,
  note,
  created_at
) VALUES
  (
    'trk_evt_demo_001_1',
    'ord_demo_001',
    'order_placed',
    'Order created via checkout.',
    '2026-12-19T09:00:00.000Z'
  ),
  (
    'trk_evt_demo_001_2',
    'ord_demo_001',
    'paid_verified',
    'Payment verified; ready for packing.',
    '2026-12-19T09:02:00.000Z'
  );

-- 7. Synthetic Sample Order 2: AA-DEMO-002 (awaiting_verification / pending)
INSERT OR IGNORE INTO orders (
  id,
  order_number,
  tracking_token,
  idempotency_key,
  subtotal_paise,
  shipping_paise,
  total_paise,
  payment_method,
  payment_status,
  fulfillment_status,
  created_at,
  updated_at
) VALUES (
  'ord_demo_002',
  'AA-DEMO-002',
  'trk_demo_002_opaque_token',
  'idem_demo_002',
  50000,
  6000,
  56000,
  'direct_upi',
  'awaiting_verification',
  'pending',
  '2026-12-19T10:00:00.000Z',
  '2026-12-19T10:00:00.000Z'
);

INSERT OR IGNORE INTO customer_delivery_details (
  order_id,
  customer_name,
  mobile,
  email,
  address_line,
  city,
  state,
  pin_code,
  whatsapp_consent
) VALUES (
  'ord_demo_002',
  'Sample Customer',
  '9000000001',
  NULL,
  '12 Synthetic Test Street, Anna Nagar',
  'Chennai',
  'Tamil Nadu',
  '600001',
  0
);

INSERT OR IGNORE INTO order_items (
  id,
  order_id,
  product_id,
  product_name_snapshot,
  volume_ml_snapshot,
  unit_price_paise,
  quantity,
  line_total_paise
) VALUES (
  'oi_demo_002',
  'ord_demo_002',
  'prod_authentic_aroma_100ml',
  'Authentic Aroma Hair Growth Oil',
  100,
  25000,
  2,
  50000
);

INSERT OR IGNORE INTO payment_attempts (
  id,
  order_id,
  method,
  provider,
  amount_paise,
  status,
  provider_order_id,
  utr_reference,
  created_at,
  updated_at
) VALUES (
  'pay_demo_002',
  'ord_demo_002',
  'direct_upi',
  'direct_upi_manual',
  56000,
  'awaiting_verification',
  NULL,
  'DEMO-UTR-000002',
  '2026-12-19T10:00:00.000Z',
  '2026-12-19T10:00:00.000Z'
);

INSERT OR IGNORE INTO tracking_events (
  id,
  order_id,
  status,
  note,
  created_at
) VALUES (
  'trk_evt_demo_002_1',
  'ord_demo_002',
  'awaiting_verification',
  'Direct UPI reference submitted; awaiting admin bank verification.',
  '2026-12-19T10:00:00.000Z'
);

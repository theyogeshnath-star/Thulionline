-- THULI (thuli.online) - Gate 2 Migration: Virtual Bundles, Internal Costing & Weight Slabs
-- Migration: 0002_bundles_costing_shipping.sql

PRAGMA foreign_keys = ON;

-- 1. Virtual Product Bundles (mapped 1:N to single physical SKU in products/inventory)
CREATE TABLE IF NOT EXISTS product_bundles (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  tamil_name TEXT NOT NULL,
  bottle_count INTEGER NOT NULL CHECK (bottle_count > 0),
  regular_price_paise INTEGER NOT NULL CHECK (regular_price_paise > 0),
  selling_price_paise INTEGER NOT NULL CHECK (selling_price_paise > 0),
  badge TEXT,
  description TEXT NOT NULL,
  is_published INTEGER NOT NULL DEFAULT 0 CHECK (is_published IN (0, 1)),
  is_active INTEGER NOT NULL DEFAULT 0 CHECK (is_active IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 2. Internal Product Cost Components (strictly admin-only; never exposed on public endpoints)
CREATE TABLE IF NOT EXISTS product_cost_components (
  product_id TEXT PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
  oil_cost_paise INTEGER NOT NULL CHECK (oil_cost_paise >= 0),
  raw_materials_cost_paise INTEGER NOT NULL CHECK (raw_materials_cost_paise >= 0),
  packaging_cost_paise INTEGER NOT NULL CHECK (packaging_cost_paise >= 0),
  labour_cost_paise INTEGER NOT NULL CHECK (labour_cost_paise >= 0),
  marketing_cost_paise INTEGER NOT NULL CHECK (marketing_cost_paise >= 0),
  gst_rate_bps INTEGER NOT NULL DEFAULT 1800 CHECK (gst_rate_bps >= 0),
  updated_at TEXT NOT NULL
);

-- 3. Weight-Based Shipping Slabs (inactive until Gate 3 courier & weight verification)
CREATE TABLE IF NOT EXISTS shipping_weight_slabs (
  id TEXT PRIMARY KEY,
  origin_pin TEXT NOT NULL,
  max_weight_grams INTEGER NOT NULL CHECK (max_weight_grams > 0),
  rate_paise INTEGER NOT NULL CHECK (rate_paise >= 0),
  rate_version TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 0 CHECK (is_active IN (0, 1)),
  note TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 4. Extend order_items with immutable bundle snapshot
ALTER TABLE order_items ADD COLUMN bundle_id TEXT;
ALTER TABLE order_items ADD COLUMN bottle_count_snapshot INTEGER;

CREATE INDEX IF NOT EXISTS idx_product_bundles_published ON product_bundles(is_published, is_active, sort_order);

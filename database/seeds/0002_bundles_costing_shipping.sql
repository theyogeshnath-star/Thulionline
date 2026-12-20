-- THULI (thuli.online) - Gate 2 Seed: Approved Bundles, Internal Costing & Proposed Weight Slabs

-- 1. Published Launch Packs + Unpublished Future Packs (4, 6, 12 bottles)
INSERT OR IGNORE INTO product_bundles (
  id, product_id, name, tamil_name, bottle_count,
  regular_price_paise, selling_price_paise, badge, description,
  is_published, is_active, sort_order, created_at, updated_at
) VALUES
  (
    'AA-THODAKKAM', 'prod_authentic_aroma_100ml', 'THULI Thodakkam', 'தொடக்கம்', 1,
    25000, 25000, NULL, 'Your first drop of everyday care.',
    1, 1, 1, '2026-12-20T00:00:00.000Z', '2026-12-20T00:00:00.000Z'
  ),
  (
    'AA-ANBU-DUO', 'prod_authentic_aroma_100ml', 'THULI Anbu Duo', 'அன்பு', 2,
    50000, 48900, NULL, 'Double the love. Share the care.',
    1, 1, 2, '2026-12-20T00:00:00.000Z', '2026-12-20T00:00:00.000Z'
  ),
  (
    'AA-NALAM-TRIO', 'prod_authentic_aroma_100ml', 'THULI Nalam Trio', 'நலம்', 3,
    75000, 69900, 'Best Value', 'More care, better value.',
    1, 1, 3, '2026-12-20T00:00:00.000Z', '2026-12-20T00:00:00.000Z'
  ),
  (
    'AA-VALAM-4', 'prod_authentic_aroma_100ml', 'THULI Valam', 'வளம்', 4,
    100000, 92000, NULL, 'Four-bottle household pack (unpublished until approved).',
    0, 0, 4, '2026-12-20T00:00:00.000Z', '2026-12-20T00:00:00.000Z'
  ),
  (
    'AA-KUDUMBAM-6', 'prod_authentic_aroma_100ml', 'THULI Kudumbam', 'குடும்பம்', 6,
    150000, 135000, NULL, 'Six-bottle family pack (unpublished until approved).',
    0, 0, 5, '2026-12-20T00:00:00.000Z', '2026-12-20T00:00:00.000Z'
  ),
  (
    'AA-BULK-12', 'prod_authentic_aroma_100ml', 'THULI Bulk', 'மொத்தம்', 12,
    300000, 264000, NULL, 'Twelve-bottle pack (unpublished until approved).',
    0, 0, 6, '2026-12-20T00:00:00.000Z', '2026-12-20T00:00:00.000Z'
  );

-- 2. Internal Product Cost Components (11400 manufacturing + 3500 marketing = 14900 paise/bottle)
INSERT OR IGNORE INTO product_cost_components (
  product_id, oil_cost_paise, raw_materials_cost_paise, packaging_cost_paise,
  labour_cost_paise, marketing_cost_paise, gst_rate_bps, updated_at
) VALUES (
  'prod_authentic_aroma_100ml', 4400, 2000, 2500, 2500, 3500, 1800, '2026-12-20T00:00:00.000Z'
);

-- 3. Proposed Weight-Based Shipping Slabs from PIN 625531 (INACTIVE until Gate 3 approval)
INSERT OR IGNORE INTO shipping_weight_slabs (
  id, origin_pin, max_weight_grams, rate_paise, rate_version, is_active, note, updated_at
) VALUES
  ('wslab_250g', '625531', 250, 6500, 'tn-weight-v2-pending', 0, 'Up to 250g (pending Gate 3 approval)', '2026-12-20T00:00:00.000Z'),
  ('wslab_500g', '625531', 500, 6500, 'tn-weight-v2-pending', 0, 'Up to 500g (pending Gate 3 approval)', '2026-12-20T00:00:00.000Z'),
  ('wslab_1000g', '625531', 1000, 10000, 'tn-weight-v2-pending', 0, 'Up to 1kg (pending Gate 3 approval)', '2026-12-20T00:00:00.000Z'),
  ('wslab_2000g', '625531', 2000, 20000, 'tn-weight-v2-pending', 0, 'Up to 2kg (pending Gate 3 approval)', '2026-12-20T00:00:00.000Z');

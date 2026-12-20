# Database (`database/`)

Cloudflare D1 (SQLite) schema, versioned migrations, synthetic seeds, and backup/restore scripts.

- `migrations/`: Sequential SQL migrations (`0001_initial_schema.sql`, etc.) covering `products`, `inventory_reservations`, `stock_movements`, `shipping_zones`, `shipping_slabs`, `orders`, `order_items`, `payment_attempts`, `payment_events`, `invoices`, `shipments`, `tracking_events`, `notification_outbox`, `admin_users`, `admin_sessions`, and `audit_log`.
- `seeds/`: Synthetic test data only (never real customer PII).
- `scripts/`: D1 export, restore rehearsal, and integrity check scripts.

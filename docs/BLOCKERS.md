# Blockers & Missing Client Inputs — THULI

**Rule:** Missing external credentials or business facts must be logged here and must not block local development with mock adapters.

| ID | Category | Missing Input / Blocker | Impact | Owner | Status |
|---|---|---|---|---|---|
| BLK-001 | Payments | Paytm merchant verification in progress; staging/prod MID and keys not yet available | Blocks live Paytm sandbox/prod verification (mock adapter used locally) | Yogesh / Client | Open |
| BLK-002 | Shipping | Actual packed weight, dimensions, dispatch address/PIN, and verified carrier slabs for 3+ bottles | 3+ bottle checkout must remain disabled until verified | Client / `BE-01` | Open |
| BLK-003 | Legal / Tax | Legal seller details (Brewrich Trading), GST registration status, HSN/tax treatment, and approved invoice format | Required before live invoicing (accountant sign-off) | Client / Accountant | Open |
| BLK-004 | Brand / Content | Confirmed product ingredients, batch/mfg/expiry, actual bottle photos, Tamil copy review, and approved policy texts (`/privacy`, `/terms`, `/shipping`, `/refunds`) | Required before production launch | Client / `PM-01` | Open |
| BLK-005 | Operations | Verified business UPI ID/QR, dedicated business WhatsApp number, business Gmail sender, and allow-listed admin Google identity | Required for staging/prod Direct UPI & email outbox | Client / `PAY-01` | Open |

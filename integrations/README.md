# Integrations (`integrations/`)

Isolated external service adapters with strict interface boundaries:

- `paytm/`: Paytm Payment Gateway adapter (`mock`, `staging`, `production` — fail-closed if unconfigured; mock rejected in production).
- `apps-script-mailer/`: Authenticated Google Apps Script bridge for Gmail delivery & private Drive PDF storage via `notification_outbox`.
- `whatsapp/`: User-initiated `wa.me` click-to-chat URL builder (explicit consent disclosure; no unofficial automation).
- `turnstile/`: Cloudflare Turnstile server-side token verification adapter.

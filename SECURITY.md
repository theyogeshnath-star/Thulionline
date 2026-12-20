# Security Policy — THULI (`thuli.online`)

## 1. Core Security Guarantees

1. **Fail-Closed Defaults:**
   - Missing Paytm merchant credentials, webhook secrets, OIDC client secrets, or Turnstile keys **must fail closed** in staging/production.
   - Production **must reject** simulated/mock payment providers and local synthetic test authentication.
2. **Server-Side Authority:**
   - Never trust client-submitted prices, shipping fees, tax amounts, stock availability, payment status, or admin flags.
   - Paytm callbacks/webhooks are **not proof of payment alone**; verify signature/checksum AND query Paytm Transaction Status API server-side for exact merchant ID, order ID, INR amount, currency, and final success status.
   - Direct UPI screenshots are supporting evidence only; only an allow-listed admin confirming actual bank credit with a unique bank reference marks an order paid.
3. **Authentication & Session Security:**
   - Admin routes (`/admin/*`, `/api/v1/admin/*`) require Google OIDC allow-list verification with server-side session storage, `HttpOnly; Secure; SameSite=Lax` cookies, CSRF protection, and explicit session expiry.
   - No hardcoded passwords, hidden admin URLs, or client-side auth checks.
4. **Bot & Abuse Protection:**
   - Cloudflare Turnstile server-side verification on abuse-sensitive endpoints (checkout/order creation, public tracking lookup rate-limiting).
5. **PII Minimization & Redaction:**
   - Public tracking (`GET /api/v1/orders/track/:token`) uses unguessable opaque random tokens and **never** exposes customer name, mobile number, email, or full postal address.
   - Logs and error responses must redact PII (phone, email, address) and secrets.
   - Store generated invoice PDFs in private storage or render reproducibly on-demand behind authenticated/token-scoped endpoints—never in public static assets.

---

## 2. Environment & Secret Management

- **Zero Secrets in Git:** `.env`, `.dev.vars`, and merchant keys are strictly gitignored.
- **Isolated Environments:** Local, staging, and production use separate D1 databases, separate Worker bindings, and separate secret stores (Wrangler Secrets / Apps Script ScriptProperties).
- **Synthetic Data Only:** Development and staging must use synthetic customer data only—never production PII.

---

## 3. Customer Data Ownership & Privacy

- **Data Controller:** **Brewrich Trading** (THULI) is the sole owner and data controller of all customer order, contact, and delivery records.
- **Data Minimization:** Only fields required for delivery and invoicing (name, mobile, optional email, postal address, city, state, PIN) are collected at guest checkout. No mandatory customer account creation.
- **No Unauthorized Sharing or AI Training:** Customer PII must never be shared with unauthorized third parties, exported to public buckets, or sent to external AI/LLM services.
- **Access Control & Audit:** Only allow-listed, authenticated admins may view customer order details; all status, payment, and stock changes are recorded in `audit_log`.
- **Synthetic Data Rule:** Development and staging must use synthetic customer data only—never production PII.

---

## 4. Reporting a Vulnerability

Do not open public issues for security vulnerabilities. Report directly to the Technical Lead (`Yogesh`) with reproduction steps and affected module paths.

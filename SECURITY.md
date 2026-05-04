# Security Posture

This file is the source of truth for how sensitive data is handled in this project. Every PR that touches user data, auth, or external integrations must self-check against these rules. Rules here are non-negotiable; deviations require an explicit ADR in the PR description.

## Threat model (v1)

We protect against:
- A logged-in user reading or modifying another user's data.
- Sensitive data (credit balances, account emails, subscription details) being readable from the browser via DevTools, page source, network tab, or `localStorage`.
- Third-party scripts on our pages (XSS, malicious dependencies) exfiltrating user data.
- DB credentials leaking through logs, error pages, or env-var dumps.

We do **not** yet protect against:
- A compromised Supabase service-role key (rotate immediately if leaked).
- A compromised host machine.
- Targeted phishing of a user's magic-link email.

## Hard rules

### 1. Server-side rendering for sensitive data
- Pages displaying subscriptions, accounts, credit balances, todos, or reminders are **Server Components**. No `'use client'` at the top.
- A `'use client'` component may receive **only the minimum display props** for a single row (e.g., display label, formatted balance, days-until-renewal). It must never receive the raw DB row.
- Never serialize whole arrays of user records into client components.

### 2. Mutations via Server Actions only
- All writes go through files in `server-actions/` marked `"use server"`.
- Every server action re-reads the session via `getCurrentUser()` and uses the user's id — never trusts an id passed from the client.
- Form-submitted ids are validated against ownership (`WHERE user_id = currentUser.id`) before any update.

### 3. Postgres RLS as defense-in-depth
- Every user-data table has `ENABLE ROW LEVEL SECURITY` plus a policy of the form `auth.uid() = user_id`.
- Catalog tables (`platforms`, `plans`, `plan_offerings`) are RLS-enabled with read-only policies for the `authenticated` role.
- The CI script `pnpm verify:rls` fails if any required table is missing RLS or policies.

### 4. No sensitive data in URLs, localStorage, or cookies
- Filtering, sorting, etc. uses POST or session-bound cookies — never URL query params for ids/balances/emails.
- We do not write any user data to `localStorage` or `sessionStorage`.
- Only the Supabase auth cookies (set by `@supabase/ssr`, which are httpOnly + secure) are stored.

### 5. Strict CSP + security headers
Set in `middleware.ts`:
- `Content-Security-Policy`: locks scripts, styles, connections to known origins.
- `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
- `Strict-Transport-Security` for HTTPS pinning in prod.

### 6. Logging discipline
- Use `safeLog()` from `lib/log/redact.ts` for anything that may contain user data.
- The redact list includes: `balance`, `current_balance`, `account_email`, `notes`, `label`, `password`, `token`, `*_key`.
- Production logs ship without raw user objects.

### 7. Secret hygiene
- All secrets live in `.env.local` (gitignored). `.env.example` has placeholders only.
- The Supabase service-role key is referenced server-side only, never imported into a client bundle.
- If a secret is ever pasted in chat, a screenshot, or a public log: rotate at the source immediately.

### 8. Dependencies
- Every new dependency is reviewed for: maintainership, install size, transitive count.
- We avoid packages that fetch remote resources at build time.

## Pre-merge checklist (paste into PR description)

- [ ] No `'use client'` component receives raw subscription/account/credit rows.
- [ ] All new mutations go through a `server-actions/*` file and re-check session.
- [ ] New tables have RLS policies; `pnpm verify:rls` passes.
- [ ] No new env vars committed; `.env.example` updated if applicable.
- [ ] No `console.log` of user data; used `safeLog` where needed.
- [ ] CSP allowlist updated only if a new origin is genuinely required.

## Incident response

If you suspect a leak:
1. Rotate the Supabase service-role key (Dashboard → Settings → API).
2. Force-revoke all sessions: Dashboard → Authentication → Users → "Sign out all users".
3. Rotate Resend API key.
4. Audit `audit_log` for the affected window.
5. Notify affected users if PII access is suspected.

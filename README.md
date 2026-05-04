# track-your-ai-credits

A multi-tenant SaaS for tracking AI platform credits, subscription renewals, and plan tiers across multiple accounts (Google Veo, Suno, Kie.ai, ElevenLabs, and more).

## What it does

- **Track credits across accounts** — multiple accounts per platform, each with their own balance and renewal date.
- **Curated plan catalog** — pick from known plan tiers per platform; record monthly cost, included credits, student-plan flag.
- **Renewal reminders** — email reminders 7d / 3d / 1d before any subscription renews or expires.
- **Per-credit-pool todos** — keep a list of things to do with a given pool before it expires.
- **Purpose tags** — segregate credits by intended use (client work, side project, experiments).

## Stack

- Next.js 15 (App Router) + TypeScript
- Supabase (Postgres + Auth + RLS + cron)
- Drizzle ORM + postgres-js driver
- Tailwind + shadcn-style primitives
- Resend (transactional email)
- Vercel (hosting)

## Local setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Environment variables

Copy `.env.example` → `.env.local` and fill in the values from your Supabase project:

```bash
cp .env.example .env.local
```

You need:

- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Project Settings → API
- `SUPABASE_SERVICE_ROLE_KEY` — same page, secret key (server-only)
- `DATABASE_URL` — Project Settings → Database → Connection string → "Session pooler". Replace `[YOUR-PASSWORD]` with the database password.
- `RESEND_API_KEY` — from resend.com (free tier OK)
- `ENCRYPTION_KEY` — generate with `openssl rand -hex 32` (used for pgcrypto encryption of account emails)

### 3. Run migrations + seed catalog

```bash
pnpm db:migrate     # creates tables, RLS policies, profile trigger
pnpm db:seed        # seeds platforms + plans (Veo, Suno, Kie.ai, ElevenLabs, Cursor, Claude, ChatGPT, Gemini, Midjourney, Runway, Perplexity, v0, Lovable, Bolt, Replit, Windsurf)
pnpm verify:rls     # CI-style check that every table has RLS + a policy
```

### 4. Start dev server

```bash
pnpm dev
```

Open http://localhost:3000 → sign in with magic link.

## Project structure

```
app/
  (auth)/login/                  magic-link form
  (dashboard)/                   gated routes (layout requires session)
    dashboard/                   main view
    subscriptions/               list + new + detail (PR #2+)
    accounts/                    account management (PR #2+)
  auth/callback/                 Supabase OAuth code exchange
lib/
  db/                            Drizzle schema + client (server-only)
  supabase/                      server + middleware Supabase clients
  log/redact.ts                  log redaction for sensitive fields
server-actions/                  all mutations live here
drizzle/                         generated migrations + handcrafted RLS
scripts/                         migrate, seed, verify-rls
middleware.ts                    auth gate + strict security headers
SECURITY.md                      hard rules for handling user data
```

## Security

See [SECURITY.md](./SECURITY.md). TL;DR: subscription / account / credit data is rendered via Server Components only; mutations via Server Actions; Postgres RLS enforces per-user isolation as defense-in-depth.

## Agent skills

The repo uses [skills.sh](https://skills.sh) to vendor AI agent guidance:

```bash
npx skills experimental_install   # restore .agents/skills/* from skills-lock.json
```

Two skills are installed:
- `supabase` — product guidance, auth, RLS, MCP server, security checklist
- `supabase-postgres-best-practices` — Postgres-specific guidance

Skill content is gitignored; only `skills-lock.json` is committed.

## Roadmap

- **PR #1 (this):** foundation, schema, auth, RLS, seed catalog, dashboard shell.
- **PR #2:** account + subscription CRUD, balance updates, credit log.
- **PR #3:** Resend reminders + Supabase cron.
- **PR #4:** todos + tags.
- **PR #5:** polish, audit log viewer, data export.
- **Later:** credits→units catalog, competitive analysis, WhatsApp, integrations.

## Backlog (not blocking any PR)

- **Sticky sessions** — verify Supabase project auth settings (JWT expiry, refresh-token rotation, inactivity timeout) so a single magic-link login lasts the full ~30 days; add UX hint on login page; add an integration test for refresh-after-expiry.

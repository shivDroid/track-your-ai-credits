# track-your-ai-credits

A multi-tenant SaaS for tracking AI platform credits, subscription renewals, and plan tiers across multiple accounts (Google Veo, Suno, Kie.ai, ElevenLabs, and more).

## What it does

- **Track credits across accounts** — multiple accounts per platform, each with their own balance and renewal date.
- **Curated plan catalog** — pick from known plan tiers per platform; record monthly cost, included credits, student-plan flag.
- **Renewal reminders** — email reminders 7d / 3d / 1d before any subscription renews or expires.
- **Per-credit-pool todos** — keep a list of things to do with a given pool before it expires.
- **Purpose tags** — segregate credits by intended use (client work, side project, experiments).

## Status

Pre-MVP. Architecture and security model agreed; foundation in progress.

## Stack

- Next.js 15 (App Router) + TypeScript
- Supabase (Postgres + Auth + RLS + cron)
- Drizzle ORM
- Tailwind + shadcn/ui
- Resend (transactional email)
- Vercel (hosting)

## Security posture

Sensitive data — accounts, credit balances, renewal info — is rendered via Server Components only. No raw rows reach the browser. Postgres RLS enforces per-user isolation at the DB layer. See [SECURITY.md](./SECURITY.md) once added.

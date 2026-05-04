import { config } from "dotenv";
config({ path: ".env.local" });

import postgres from "postgres";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is not set in .env.local");

const REQUIRED_RLS_TABLES = [
  "profiles",
  "accounts",
  "subscriptions",
  "credit_logs",
  "todos",
  "reminders",
  "audit_log",
  "platforms",
  "plans",
  "plan_offerings",
];

async function main() {
  const sql = postgres(databaseUrl!, { max: 1, prepare: false });

  const rows = await sql<{ tablename: string; rowsecurity: boolean }[]>`
    SELECT tablename, rowsecurity
    FROM pg_tables
    WHERE schemaname = 'public'
      AND tablename = ANY(${REQUIRED_RLS_TABLES})
  `;

  const missing: string[] = [];
  const rlsOff: string[] = [];
  const found = new Set(rows.map((r) => r.tablename));

  for (const t of REQUIRED_RLS_TABLES) {
    if (!found.has(t)) missing.push(t);
  }
  for (const r of rows) {
    if (!r.rowsecurity) rlsOff.push(r.tablename);
  }

  if (missing.length || rlsOff.length) {
    if (missing.length) console.error("Missing tables:", missing);
    if (rlsOff.length) console.error("Tables without RLS enabled:", rlsOff);
    await sql.end();
    process.exit(1);
  }

  const policies = await sql<{ tablename: string; count: bigint }[]>`
    SELECT tablename, COUNT(*)::bigint AS count
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = ANY(${REQUIRED_RLS_TABLES})
    GROUP BY tablename
  `;
  const policyMap = new Map(policies.map((p) => [p.tablename, Number(p.count)]));
  const noPolicies = REQUIRED_RLS_TABLES.filter((t) => !policyMap.get(t));

  if (noPolicies.length) {
    console.error("Tables with RLS enabled but no policies:", noPolicies);
    await sql.end();
    process.exit(1);
  }

  console.log("✓ All required tables have RLS enabled and at least one policy.");
  for (const t of REQUIRED_RLS_TABLES) {
    console.log(`   ${t}: ${policyMap.get(t)} policy(ies)`);
  }

  await sql.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

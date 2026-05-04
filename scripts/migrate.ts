import { config } from "dotenv";
config({ path: ".env.local" });

import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set in .env.local");
}

async function main() {
  const sql = postgres(databaseUrl!, { max: 1, prepare: false });
  const db = drizzle(sql);

  console.log("→ Running Drizzle-generated migrations…");
  await migrate(db, { migrationsFolder: "./drizzle" });

  console.log("→ Applying handcrafted RLS / extension SQL files…");
  const files = (await readdir("./drizzle"))
    .filter((f) => f.endsWith(".sql") && /^\d{4}_/.test(f))
    .sort();
  for (const f of files) {
    if (f === "0000_brown_xavin.sql") continue; // applied by drizzle migrate
    const content = await readFile(join("./drizzle", f), "utf8");
    console.log(`   • ${f}`);
    await sql.unsafe(content);
  }

  console.log("✓ Migrations applied.");
  await sql.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

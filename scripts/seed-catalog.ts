import { config } from "dotenv";
config({ path: ".env.local" });

import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import * as schema from "../lib/db/schema";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is not set in .env.local");

type PlanSeed = {
  slug: string;
  name: string;
  monthlyCostUsd?: string;
  includedCredits?: number;
  creditPeriod?: "monthly" | "annual" | "weekly" | "daily" | "one_time";
  isStudentPlan?: boolean;
  notes?: string;
  sortOrder?: number;
};

type PlatformSeed = {
  slug: string;
  name: string;
  homepage?: string;
  category?: string;
  plans: PlanSeed[];
};

const catalog: PlatformSeed[] = [
  {
    slug: "google-veo",
    name: "Google Veo",
    homepage: "https://deepmind.google/technologies/veo/",
    category: "video",
    plans: [
      { slug: "free", name: "Free", monthlyCostUsd: "0", sortOrder: 0 },
      { slug: "pro", name: "Pro", sortOrder: 10 },
      { slug: "ultra", name: "Ultra", sortOrder: 20 },
    ],
  },
  {
    slug: "suno",
    name: "Suno",
    homepage: "https://suno.com",
    category: "music",
    plans: [
      {
        slug: "free",
        name: "Free",
        monthlyCostUsd: "0",
        includedCredits: 50,
        creditPeriod: "daily",
        sortOrder: 0,
      },
      {
        slug: "pro",
        name: "Pro",
        monthlyCostUsd: "10",
        includedCredits: 2500,
        sortOrder: 10,
      },
      {
        slug: "premier",
        name: "Premier",
        monthlyCostUsd: "30",
        includedCredits: 10000,
        sortOrder: 20,
      },
    ],
  },
  {
    slug: "kie-ai",
    name: "Kie.ai",
    homepage: "https://kie.ai",
    category: "video",
    plans: [
      { slug: "free", name: "Free", monthlyCostUsd: "0", sortOrder: 0 },
      { slug: "pro", name: "Pro", sortOrder: 10 },
    ],
  },
  {
    slug: "elevenlabs",
    name: "ElevenLabs",
    homepage: "https://elevenlabs.io",
    category: "voice",
    plans: [
      {
        slug: "free",
        name: "Free",
        monthlyCostUsd: "0",
        includedCredits: 10000,
        sortOrder: 0,
      },
      {
        slug: "starter",
        name: "Starter",
        monthlyCostUsd: "5",
        includedCredits: 30000,
        sortOrder: 10,
      },
      {
        slug: "creator",
        name: "Creator",
        monthlyCostUsd: "22",
        includedCredits: 100000,
        sortOrder: 20,
      },
      {
        slug: "pro",
        name: "Pro",
        monthlyCostUsd: "99",
        includedCredits: 500000,
        sortOrder: 30,
      },
      {
        slug: "scale",
        name: "Scale",
        monthlyCostUsd: "330",
        includedCredits: 2000000,
        sortOrder: 40,
      },
    ],
  },
  {
    slug: "claude",
    name: "Claude (Anthropic)",
    homepage: "https://claude.ai",
    category: "chat",
    plans: [
      { slug: "free", name: "Free", monthlyCostUsd: "0", sortOrder: 0 },
      { slug: "pro", name: "Pro", monthlyCostUsd: "20", sortOrder: 10 },
      { slug: "max", name: "Max", monthlyCostUsd: "100", sortOrder: 20 },
    ],
  },
  {
    slug: "chatgpt",
    name: "ChatGPT (OpenAI)",
    homepage: "https://chatgpt.com",
    category: "chat",
    plans: [
      { slug: "free", name: "Free", monthlyCostUsd: "0", sortOrder: 0 },
      { slug: "plus", name: "Plus", monthlyCostUsd: "20", sortOrder: 10 },
      { slug: "pro", name: "Pro", monthlyCostUsd: "200", sortOrder: 20 },
    ],
  },
  {
    slug: "gemini",
    name: "Google Gemini / AI Pro",
    homepage: "https://gemini.google.com",
    category: "chat",
    plans: [
      { slug: "free", name: "Free", monthlyCostUsd: "0", sortOrder: 0 },
      {
        slug: "ai-pro",
        name: "AI Pro",
        monthlyCostUsd: "20",
        sortOrder: 10,
      },
      {
        slug: "ai-pro-student",
        name: "AI Pro (Student)",
        monthlyCostUsd: "0",
        isStudentPlan: true,
        notes: "Free for verified students, typically 12-month term.",
        sortOrder: 15,
      },
      {
        slug: "ai-ultra",
        name: "AI Ultra",
        monthlyCostUsd: "250",
        sortOrder: 20,
      },
    ],
  },
  {
    slug: "cursor",
    name: "Cursor",
    homepage: "https://cursor.com",
    category: "coding",
    plans: [
      { slug: "hobby", name: "Hobby", monthlyCostUsd: "0", sortOrder: 0 },
      { slug: "pro", name: "Pro", monthlyCostUsd: "20", sortOrder: 10 },
      { slug: "ultra", name: "Ultra", monthlyCostUsd: "200", sortOrder: 20 },
    ],
  },
  {
    slug: "midjourney",
    name: "Midjourney",
    homepage: "https://midjourney.com",
    category: "image",
    plans: [
      { slug: "basic", name: "Basic", monthlyCostUsd: "10", sortOrder: 0 },
      {
        slug: "standard",
        name: "Standard",
        monthlyCostUsd: "30",
        sortOrder: 10,
      },
      { slug: "pro", name: "Pro", monthlyCostUsd: "60", sortOrder: 20 },
      { slug: "mega", name: "Mega", monthlyCostUsd: "120", sortOrder: 30 },
    ],
  },
  {
    slug: "runway",
    name: "Runway",
    homepage: "https://runwayml.com",
    category: "video",
    plans: [
      { slug: "free", name: "Free", monthlyCostUsd: "0", sortOrder: 0 },
      {
        slug: "standard",
        name: "Standard",
        monthlyCostUsd: "15",
        sortOrder: 10,
      },
      { slug: "pro", name: "Pro", monthlyCostUsd: "35", sortOrder: 20 },
      {
        slug: "unlimited",
        name: "Unlimited",
        monthlyCostUsd: "95",
        sortOrder: 30,
      },
    ],
  },
  {
    slug: "perplexity",
    name: "Perplexity",
    homepage: "https://perplexity.ai",
    category: "chat",
    plans: [
      { slug: "free", name: "Free", monthlyCostUsd: "0", sortOrder: 0 },
      { slug: "pro", name: "Pro", monthlyCostUsd: "20", sortOrder: 10 },
    ],
  },
  {
    slug: "v0",
    name: "v0 (Vercel)",
    homepage: "https://v0.app",
    category: "coding",
    plans: [
      { slug: "free", name: "Free", monthlyCostUsd: "0", sortOrder: 0 },
      { slug: "premium", name: "Premium", monthlyCostUsd: "20", sortOrder: 10 },
      { slug: "team", name: "Team", monthlyCostUsd: "30", sortOrder: 20 },
    ],
  },
  {
    slug: "lovable",
    name: "Lovable",
    homepage: "https://lovable.dev",
    category: "coding",
    plans: [
      { slug: "free", name: "Free", monthlyCostUsd: "0", sortOrder: 0 },
      { slug: "pro", name: "Pro", monthlyCostUsd: "25", sortOrder: 10 },
      { slug: "teams", name: "Teams", monthlyCostUsd: "30", sortOrder: 20 },
    ],
  },
  {
    slug: "bolt",
    name: "Bolt.new",
    homepage: "https://bolt.new",
    category: "coding",
    plans: [
      { slug: "free", name: "Free", monthlyCostUsd: "0", sortOrder: 0 },
      { slug: "pro", name: "Pro", monthlyCostUsd: "20", sortOrder: 10 },
    ],
  },
  {
    slug: "replit",
    name: "Replit",
    homepage: "https://replit.com",
    category: "coding",
    plans: [
      { slug: "starter", name: "Starter", monthlyCostUsd: "0", sortOrder: 0 },
      { slug: "core", name: "Core", monthlyCostUsd: "25", sortOrder: 10 },
    ],
  },
  {
    slug: "windsurf",
    name: "Windsurf",
    homepage: "https://windsurf.com",
    category: "coding",
    plans: [
      { slug: "free", name: "Free", monthlyCostUsd: "0", sortOrder: 0 },
      { slug: "pro", name: "Pro", monthlyCostUsd: "15", sortOrder: 10 },
    ],
  },
];

async function main() {
  const sql = postgres(databaseUrl!, { max: 1, prepare: false });
  const db = drizzle(sql, { schema });

  for (const p of catalog) {
    const existing = await db
      .select()
      .from(schema.platforms)
      .where(eq(schema.platforms.slug, p.slug))
      .limit(1);

    let platformId: string;
    if (existing[0]) {
      platformId = existing[0].id;
      await db
        .update(schema.platforms)
        .set({ name: p.name, homepage: p.homepage, category: p.category })
        .where(eq(schema.platforms.id, platformId));
    } else {
      const [inserted] = await db
        .insert(schema.platforms)
        .values({
          slug: p.slug,
          name: p.name,
          homepage: p.homepage,
          category: p.category,
        })
        .returning({ id: schema.platforms.id });
      platformId = inserted.id;
    }

    for (const plan of p.plans) {
      await db
        .insert(schema.plans)
        .values({
          platformId,
          slug: plan.slug,
          name: plan.name,
          monthlyCostUsd: plan.monthlyCostUsd,
          includedCredits: plan.includedCredits,
          creditPeriod: plan.creditPeriod ?? "monthly",
          isStudentPlan: plan.isStudentPlan ?? false,
          notes: plan.notes,
          sortOrder: plan.sortOrder ?? 0,
        })
        .onConflictDoNothing({
          target: [schema.plans.platformId, schema.plans.slug],
        });
    }

    console.log(`✓ ${p.name} (${p.plans.length} plans)`);
  }

  console.log(`\nSeeded ${catalog.length} platforms.`);
  await sql.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

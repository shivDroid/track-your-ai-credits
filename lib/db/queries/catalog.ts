import "server-only";

import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db/client";

export async function listPlatformsWithPlans() {
  const platforms = await db
    .select()
    .from(schema.platforms)
    .orderBy(asc(schema.platforms.name));

  const plans = await db
    .select()
    .from(schema.plans)
    .orderBy(asc(schema.plans.sortOrder), asc(schema.plans.name));

  return platforms.map((p) => ({
    ...p,
    plans: plans.filter((pl) => pl.platformId === p.id),
  }));
}

export async function getPlatform(id: string) {
  const [row] = await db
    .select()
    .from(schema.platforms)
    .where(eq(schema.platforms.id, id))
    .limit(1);
  return row ?? null;
}

export async function getPlan(id: string) {
  const [row] = await db
    .select()
    .from(schema.plans)
    .where(eq(schema.plans.id, id))
    .limit(1);
  return row ?? null;
}

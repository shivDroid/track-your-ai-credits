import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db/client";

export async function listAccountsForUser(userId: string) {
  return db
    .select({
      id: schema.accounts.id,
      label: schema.accounts.label,
      notes: schema.accounts.notes,
      status: schema.accounts.status,
      platformId: schema.accounts.platformId,
      platformName: schema.platforms.name,
      platformSlug: schema.platforms.slug,
      createdAt: schema.accounts.createdAt,
    })
    .from(schema.accounts)
    .innerJoin(
      schema.platforms,
      eq(schema.accounts.platformId, schema.platforms.id),
    )
    .where(eq(schema.accounts.userId, userId))
    .orderBy(asc(schema.accounts.label));
}

export async function findAccountByLabel(
  userId: string,
  platformId: string,
  label: string,
) {
  const [row] = await db
    .select()
    .from(schema.accounts)
    .where(
      and(
        eq(schema.accounts.userId, userId),
        eq(schema.accounts.platformId, platformId),
        eq(schema.accounts.label, label),
      ),
    )
    .limit(1);
  return row ?? null;
}

import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db/client";

export type SubscriptionWithRefs = Awaited<
  ReturnType<typeof listSubscriptionsForUser>
>[number];

export async function listSubscriptionsForUser(userId: string) {
  return db
    .select({
      id: schema.subscriptions.id,
      label: schema.accounts.label,
      accountId: schema.subscriptions.accountId,
      planName: schema.plans.name,
      customPlanName: schema.subscriptions.customPlanName,
      platformName: schema.platforms.name,
      platformSlug: schema.platforms.slug,
      monthlyCostUsd: schema.subscriptions.customMonthlyCostUsd,
      planMonthlyCostUsd: schema.plans.monthlyCostUsd,
      currentBalance: schema.subscriptions.currentBalance,
      renewalDate: schema.subscriptions.renewalDate,
      autoRenew: schema.subscriptions.autoRenew,
      purposeTag: schema.subscriptions.purposeTag,
      status: schema.subscriptions.status,
      isStudentPlan: schema.plans.isStudentPlan,
      includedCredits: schema.plans.includedCredits,
      customIncludedCredits: schema.subscriptions.customIncludedCredits,
      createdAt: schema.subscriptions.createdAt,
    })
    .from(schema.subscriptions)
    .innerJoin(
      schema.accounts,
      eq(schema.subscriptions.accountId, schema.accounts.id),
    )
    .innerJoin(
      schema.platforms,
      eq(schema.accounts.platformId, schema.platforms.id),
    )
    .leftJoin(schema.plans, eq(schema.subscriptions.planId, schema.plans.id))
    .where(eq(schema.subscriptions.userId, userId))
    .orderBy(asc(schema.subscriptions.renewalDate));
}

export async function getSubscriptionForUser(id: string, userId: string) {
  const [row] = await db
    .select({
      id: schema.subscriptions.id,
      accountId: schema.subscriptions.accountId,
      label: schema.accounts.label,
      planId: schema.subscriptions.planId,
      planName: schema.plans.name,
      customPlanName: schema.subscriptions.customPlanName,
      platformId: schema.accounts.platformId,
      platformName: schema.platforms.name,
      monthlyCostUsd: schema.subscriptions.customMonthlyCostUsd,
      planMonthlyCostUsd: schema.plans.monthlyCostUsd,
      currentBalance: schema.subscriptions.currentBalance,
      renewalDate: schema.subscriptions.renewalDate,
      autoRenew: schema.subscriptions.autoRenew,
      purposeTag: schema.subscriptions.purposeTag,
      status: schema.subscriptions.status,
      includedCredits: schema.plans.includedCredits,
      customIncludedCredits: schema.subscriptions.customIncludedCredits,
      isStudentPlan: schema.plans.isStudentPlan,
      createdAt: schema.subscriptions.createdAt,
    })
    .from(schema.subscriptions)
    .innerJoin(
      schema.accounts,
      eq(schema.subscriptions.accountId, schema.accounts.id),
    )
    .innerJoin(
      schema.platforms,
      eq(schema.accounts.platformId, schema.platforms.id),
    )
    .leftJoin(schema.plans, eq(schema.subscriptions.planId, schema.plans.id))
    .where(
      and(
        eq(schema.subscriptions.id, id),
        eq(schema.subscriptions.userId, userId),
      ),
    )
    .limit(1);
  return row ?? null;
}

export async function listCreditLogsForSubscription(
  subscriptionId: string,
  userId: string,
) {
  return db
    .select()
    .from(schema.creditLogs)
    .where(
      and(
        eq(schema.creditLogs.subscriptionId, subscriptionId),
        eq(schema.creditLogs.userId, userId),
      ),
    )
    .orderBy(asc(schema.creditLogs.recordedAt));
}

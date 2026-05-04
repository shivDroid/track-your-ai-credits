"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { db, schema } from "@/lib/db/client";
import { findAccountByLabel } from "@/lib/db/queries/accounts";
import { getCurrentUser } from "@/lib/supabase/server";

const createSchema = z.object({
  platformId: z.string().uuid(),
  planId: z.string().uuid().optional(),
  customPlanName: z.string().trim().max(80).optional(),
  customMonthlyCostUsd: z.string().trim().optional(),
  customIncludedCredits: z.string().trim().optional(),
  label: z.string().trim().min(1).max(80),
  renewalDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("")),
  currentBalance: z.string().trim().optional(),
  purposeTag: z.string().trim().max(60).optional(),
});

function emptyToUndef<T extends string | undefined>(v: T) {
  return v === "" ? undefined : v;
}

function decimalOrUndef(v: string | undefined) {
  if (!v) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? v : undefined;
}

function intOrUndef(v: string | undefined) {
  if (!v) return undefined;
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? n : undefined;
}

export async function createSubscription(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const parsed = createSchema.safeParse({
    platformId: formData.get("platformId"),
    planId: emptyToUndef(formData.get("planId")?.toString()),
    customPlanName: emptyToUndef(formData.get("customPlanName")?.toString()),
    customMonthlyCostUsd: emptyToUndef(
      formData.get("customMonthlyCostUsd")?.toString(),
    ),
    customIncludedCredits: emptyToUndef(
      formData.get("customIncludedCredits")?.toString(),
    ),
    label: formData.get("label"),
    renewalDate: emptyToUndef(formData.get("renewalDate")?.toString()),
    currentBalance: emptyToUndef(formData.get("currentBalance")?.toString()),
    purposeTag: emptyToUndef(formData.get("purposeTag")?.toString()),
  });

  if (!parsed.success) {
    redirect(
      `/subscriptions/new?error=${encodeURIComponent("Please check the form values.")}`,
    );
  }

  const data = parsed.data;
  if (!data.planId && !data.customPlanName) {
    redirect(
      `/subscriptions/new?error=${encodeURIComponent("Pick a plan or enter a custom plan name.")}`,
    );
  }

  // Find or create the account row keyed on (user, platform, label).
  const existing = await findAccountByLabel(
    user.id,
    data.platformId,
    data.label,
  );
  let accountId = existing?.id;
  if (!accountId) {
    const [created] = await db
      .insert(schema.accounts)
      .values({
        userId: user.id,
        platformId: data.platformId,
        label: data.label,
      })
      .returning({ id: schema.accounts.id });
    accountId = created.id;
  }

  const [sub] = await db
    .insert(schema.subscriptions)
    .values({
      userId: user.id,
      accountId,
      planId: data.planId,
      customPlanName: data.planId ? undefined : data.customPlanName,
      customMonthlyCostUsd: data.planId
        ? undefined
        : decimalOrUndef(data.customMonthlyCostUsd),
      customIncludedCredits: data.planId
        ? undefined
        : intOrUndef(data.customIncludedCredits),
      currentBalance: decimalOrUndef(data.currentBalance),
      renewalDate: data.renewalDate || null,
      purposeTag: data.purposeTag || null,
    })
    .returning({ id: schema.subscriptions.id });

  if (data.currentBalance) {
    await db.insert(schema.creditLogs).values({
      userId: user.id,
      subscriptionId: sub.id,
      balance: data.currentBalance,
      note: "Initial balance",
    });
  }

  await db.insert(schema.auditLog).values({
    userId: user.id,
    entity: "subscription",
    entityId: sub.id,
    action: "create",
  });

  revalidatePath("/dashboard");
  revalidatePath("/subscriptions");
  redirect(`/subscriptions/${sub.id}`);
}

const balanceSchema = z.object({
  subscriptionId: z.string().uuid(),
  balance: z.string().trim().min(1),
  note: z.string().trim().max(160).optional(),
});

export async function updateBalance(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const parsed = balanceSchema.safeParse({
    subscriptionId: formData.get("subscriptionId"),
    balance: formData.get("balance"),
    note: emptyToUndef(formData.get("note")?.toString()),
  });
  if (!parsed.success) return;

  const balance = decimalOrUndef(parsed.data.balance);
  if (!balance) return;

  // Re-check ownership before write.
  const [owned] = await db
    .select({ id: schema.subscriptions.id })
    .from(schema.subscriptions)
    .where(
      and(
        eq(schema.subscriptions.id, parsed.data.subscriptionId),
        eq(schema.subscriptions.userId, user.id),
      ),
    )
    .limit(1);
  if (!owned) return;

  await db
    .update(schema.subscriptions)
    .set({ currentBalance: balance, updatedAt: new Date() })
    .where(eq(schema.subscriptions.id, parsed.data.subscriptionId));

  await db.insert(schema.creditLogs).values({
    userId: user.id,
    subscriptionId: parsed.data.subscriptionId,
    balance,
    note: parsed.data.note,
  });

  await db.insert(schema.auditLog).values({
    userId: user.id,
    entity: "subscription",
    entityId: parsed.data.subscriptionId,
    action: "update_balance",
  });

  revalidatePath(`/subscriptions/${parsed.data.subscriptionId}`);
  revalidatePath("/dashboard");
}

const editSchema = z.object({
  subscriptionId: z.string().uuid(),
  label: z.string().trim().min(1).max(80),
  renewalDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("")),
  purposeTag: z.string().trim().max(60).optional(),
  status: z.enum(["active", "cancelled", "expired", "paused"]).optional(),
});

export async function updateSubscription(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const parsed = editSchema.safeParse({
    subscriptionId: formData.get("subscriptionId"),
    label: formData.get("label"),
    renewalDate: emptyToUndef(formData.get("renewalDate")?.toString()),
    purposeTag: emptyToUndef(formData.get("purposeTag")?.toString()),
    status: emptyToUndef(formData.get("status")?.toString()),
  });
  if (!parsed.success) return;

  const [sub] = await db
    .select({
      accountId: schema.subscriptions.accountId,
    })
    .from(schema.subscriptions)
    .where(
      and(
        eq(schema.subscriptions.id, parsed.data.subscriptionId),
        eq(schema.subscriptions.userId, user.id),
      ),
    )
    .limit(1);
  if (!sub) return;

  await db
    .update(schema.accounts)
    .set({ label: parsed.data.label, updatedAt: new Date() })
    .where(
      and(
        eq(schema.accounts.id, sub.accountId),
        eq(schema.accounts.userId, user.id),
      ),
    );

  await db
    .update(schema.subscriptions)
    .set({
      renewalDate: parsed.data.renewalDate || null,
      purposeTag: parsed.data.purposeTag || null,
      status: parsed.data.status,
      updatedAt: new Date(),
    })
    .where(eq(schema.subscriptions.id, parsed.data.subscriptionId));

  await db.insert(schema.auditLog).values({
    userId: user.id,
    entity: "subscription",
    entityId: parsed.data.subscriptionId,
    action: "update",
  });

  revalidatePath(`/subscriptions/${parsed.data.subscriptionId}`);
  revalidatePath("/dashboard");
  revalidatePath("/subscriptions");
}

export async function deleteSubscription(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const id = String(formData.get("subscriptionId") ?? "");
  if (!id) return;

  const [owned] = await db
    .select({ id: schema.subscriptions.id })
    .from(schema.subscriptions)
    .where(
      and(
        eq(schema.subscriptions.id, id),
        eq(schema.subscriptions.userId, user.id),
      ),
    )
    .limit(1);
  if (!owned) return;

  await db.delete(schema.subscriptions).where(eq(schema.subscriptions.id, id));

  await db.insert(schema.auditLog).values({
    userId: user.id,
    entity: "subscription",
    entityId: id,
    action: "delete",
  });

  revalidatePath("/dashboard");
  revalidatePath("/subscriptions");
  redirect("/subscriptions");
}

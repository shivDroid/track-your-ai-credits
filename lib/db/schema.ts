import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgSchema,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const authSchema = pgSchema("auth");
const authUsers = authSchema.table("users", {
  id: uuid("id").primaryKey(),
});

export const subscriptionStatus = pgEnum("subscription_status", [
  "active",
  "cancelled",
  "expired",
  "paused",
]);

export const accountStatus = pgEnum("account_status", [
  "active",
  "cancelled",
  "archived",
]);

export const creditPeriod = pgEnum("credit_period", [
  "monthly",
  "annual",
  "weekly",
  "daily",
  "one_time",
]);

export const reminderKind = pgEnum("reminder_kind", [
  "renewal_7d",
  "renewal_3d",
  "renewal_1d",
  "renewal_day",
  "low_balance",
]);

export const reminderStatus = pgEnum("reminder_status", [
  "pending",
  "sent",
  "failed",
  "skipped",
]);

export const reminderChannel = pgEnum("reminder_channel", [
  "email",
  "whatsapp",
]);

export const unitKind = pgEnum("unit_kind", [
  "video_seconds",
  "image",
  "audio_minutes",
  "tokens",
  "request",
  "other",
]);

export const profiles = pgTable("profiles", {
  id: uuid("id")
    .primaryKey()
    .references(() => authUsers.id, { onDelete: "cascade" }),
  displayName: text("display_name"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const platforms = pgTable(
  "platforms",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    homepage: text("homepage"),
    logoUrl: text("logo_url"),
    category: text("category"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => ({
    slugIdx: uniqueIndex("platforms_slug_idx").on(t.slug),
  }),
);

export const plans = pgTable(
  "plans",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    platformId: uuid("platform_id")
      .notNull()
      .references(() => platforms.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    monthlyCostUsd: numeric("monthly_cost_usd", { precision: 10, scale: 2 }),
    includedCredits: integer("included_credits"),
    creditPeriod: creditPeriod("credit_period").default("monthly").notNull(),
    isStudentPlan: boolean("is_student_plan").default(false).notNull(),
    notes: text("notes"),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => ({
    platformSlugIdx: uniqueIndex("plans_platform_slug_idx").on(
      t.platformId,
      t.slug,
    ),
  }),
);

export const planOfferings = pgTable("plan_offerings", {
  id: uuid("id").defaultRandom().primaryKey(),
  planId: uuid("plan_id")
    .notNull()
    .references(() => plans.id, { onDelete: "cascade" }),
  unitKind: unitKind("unit_kind").notNull(),
  creditsPerUnit: numeric("credits_per_unit", { precision: 10, scale: 4 }),
  qualityTier: text("quality_tier"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const accounts = pgTable(
  "accounts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    platformId: uuid("platform_id")
      .notNull()
      .references(() => platforms.id, { onDelete: "restrict" }),
    label: text("label").notNull(),
    accountEmailEncrypted: text("account_email_encrypted"),
    notes: text("notes"),
    status: accountStatus("status").default("active").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => ({
    userIdx: index("accounts_user_idx").on(t.userId),
  }),
);

export const subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    accountId: uuid("account_id")
      .notNull()
      .references(() => accounts.id, { onDelete: "cascade" }),
    planId: uuid("plan_id").references(() => plans.id, {
      onDelete: "set null",
    }),
    customPlanName: text("custom_plan_name"),
    customMonthlyCostUsd: numeric("custom_monthly_cost_usd", {
      precision: 10,
      scale: 2,
    }),
    customIncludedCredits: integer("custom_included_credits"),
    currentBalance: numeric("current_balance", {
      precision: 12,
      scale: 2,
    }),
    renewalDate: date("renewal_date"),
    autoRenew: boolean("auto_renew").default(true).notNull(),
    purposeTag: text("purpose_tag"),
    status: subscriptionStatus("status").default("active").notNull(),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => ({
    userRenewalIdx: index("subs_user_renewal_idx").on(t.userId, t.renewalDate),
    userStatusIdx: index("subs_user_status_idx").on(t.userId, t.status),
  }),
);

export const creditLogs = pgTable(
  "credit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    subscriptionId: uuid("subscription_id")
      .notNull()
      .references(() => subscriptions.id, { onDelete: "cascade" }),
    balance: numeric("balance", { precision: 12, scale: 2 }).notNull(),
    delta: numeric("delta", { precision: 12, scale: 2 }),
    note: text("note"),
    recordedAt: timestamp("recorded_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => ({
    subIdx: index("credit_logs_sub_idx").on(t.subscriptionId, t.recordedAt),
  }),
);

export const todos = pgTable(
  "todos",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    subscriptionId: uuid("subscription_id").references(() => subscriptions.id, {
      onDelete: "cascade",
    }),
    text: text("text").notNull(),
    done: boolean("done").default(false).notNull(),
    dueAt: timestamp("due_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => ({
    userIdx: index("todos_user_idx").on(t.userId, t.done),
    subIdx: index("todos_sub_idx").on(t.subscriptionId),
  }),
);

export const reminders = pgTable(
  "reminders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    subscriptionId: uuid("subscription_id")
      .notNull()
      .references(() => subscriptions.id, { onDelete: "cascade" }),
    kind: reminderKind("kind").notNull(),
    channel: reminderChannel("channel").default("email").notNull(),
    remindAt: timestamp("remind_at", { withTimezone: true }).notNull(),
    status: reminderStatus("status").default("pending").notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    failureReason: text("failure_reason"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => ({
    dispatchIdx: index("reminders_dispatch_idx").on(t.status, t.remindAt),
    subKindIdx: uniqueIndex("reminders_sub_kind_idx").on(
      t.subscriptionId,
      t.kind,
      t.remindAt,
    ),
  }),
);

export const auditLog = pgTable(
  "audit_log",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => authUsers.id, {
      onDelete: "set null",
    }),
    entity: text("entity").notNull(),
    entityId: uuid("entity_id"),
    action: text("action").notNull(),
    diff: jsonb("diff"),
    ip: text("ip"),
    userAgent: text("user_agent"),
    at: timestamp("at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    userAtIdx: index("audit_user_at_idx").on(t.userId, t.at),
  }),
);

export type Profile = typeof profiles.$inferSelect;
export type Platform = typeof platforms.$inferSelect;
export type Plan = typeof plans.$inferSelect;
export type Account = typeof accounts.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
export type CreditLog = typeof creditLogs.$inferSelect;
export type Todo = typeof todos.$inferSelect;
export type Reminder = typeof reminders.$inferSelect;

export const sqlNow = sql`now()`;

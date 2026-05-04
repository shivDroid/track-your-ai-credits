import { notFound, redirect } from "next/navigation";
import Link from "next/link";

import {
  getSubscriptionForUser,
  listCreditLogsForSubscription,
} from "@/lib/db/queries/subscriptions";
import { getCurrentUser } from "@/lib/supabase/server";
import {
  daysUntil,
  formatBalance,
  formatRenewal,
  formatUsd,
} from "@/lib/format";
import {
  deleteSubscription,
  updateBalance,
  updateSubscription,
} from "@/server-actions/subscriptions";

export default async function SubscriptionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const sub = await getSubscriptionForUser(id, user.id);
  if (!sub) notFound();

  const logs = await listCreditLogsForSubscription(id, user.id);
  const days = daysUntil(sub.renewalDate);
  const cost = sub.planMonthlyCostUsd ?? sub.monthlyCostUsd;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-1">
        <Link
          href="/subscriptions"
          className="text-xs text-muted-foreground hover:underline"
        >
          ← All subscriptions
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">{sub.label}</h1>
        <p className="text-sm text-muted-foreground">
          {sub.platformName} • {sub.planName ?? sub.customPlanName ?? "Custom plan"}
          {sub.isStudentPlan ? " • student plan" : ""}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Balance" value={formatBalance(sub.currentBalance)} />
        <Stat label="Monthly cost" value={`${formatUsd(cost)}/mo`} />
        <Stat
          label="Renews"
          value={formatRenewal(sub.renewalDate)}
          tone={
            days !== null && days < 0
              ? "danger"
              : days !== null && days <= 7
                ? "warn"
                : undefined
          }
        />
      </div>

      <section className="space-y-3 rounded-lg border p-4">
        <h2 className="text-sm font-medium">Update balance</h2>
        <p className="text-xs text-muted-foreground">
          Records a snapshot to the credit log so you can see burn rate over time.
        </p>
        <form
          action={updateBalance}
          className="grid gap-3 sm:grid-cols-[1fr_2fr_auto]"
        >
          <input type="hidden" name="subscriptionId" value={sub.id} />
          <input
            type="number"
            step="0.01"
            min="0"
            name="balance"
            required
            placeholder="new balance"
            className="rounded-md border bg-background px-3 py-2 text-sm"
          />
          <input
            type="text"
            name="note"
            maxLength={160}
            placeholder="optional note (e.g. 'after Veo session')"
            className="rounded-md border bg-background px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Save
          </button>
        </form>
      </section>

      <section className="space-y-3 rounded-lg border p-4">
        <h2 className="text-sm font-medium">Edit subscription</h2>
        <form action={updateSubscription} className="grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="subscriptionId" value={sub.id} />
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs text-muted-foreground">Label</label>
            <input
              type="text"
              name="label"
              required
              maxLength={80}
              defaultValue={sub.label}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Renewal date</label>
            <input
              type="date"
              name="renewalDate"
              defaultValue={sub.renewalDate ?? ""}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">Status</label>
            <select
              name="status"
              defaultValue={sub.status}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            >
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="cancelled">Cancelled</option>
              <option value="expired">Expired</option>
            </select>
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs text-muted-foreground">Purpose tag</label>
            <input
              type="text"
              name="purposeTag"
              maxLength={60}
              defaultValue={sub.purposeTag ?? ""}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              Save changes
            </button>
          </div>
        </form>
      </section>

      <section className="space-y-3 rounded-lg border p-4">
        <h2 className="text-sm font-medium">Credit history</h2>
        {logs.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No balance updates recorded yet.
          </p>
        ) : (
          <ul className="space-y-2 text-sm">
            {logs.map((l) => (
              <li
                key={l.id}
                className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0"
              >
                <div>
                  <div className="font-medium">{formatBalance(l.balance)}</div>
                  {l.note ? (
                    <div className="text-xs text-muted-foreground">{l.note}</div>
                  ) : null}
                </div>
                <div className="text-xs text-muted-foreground">
                  {new Date(l.recordedAt).toLocaleString()}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3 rounded-lg border border-red-200 bg-red-50/40 p-4">
        <h2 className="text-sm font-medium text-red-800">Danger zone</h2>
        <p className="text-xs text-red-700">
          Deleting removes this subscription, its credit history, and any
          reminders. Cannot be undone.
        </p>
        <form action={deleteSubscription}>
          <input type="hidden" name="subscriptionId" value={sub.id} />
          <button
            type="submit"
            className="rounded-md border border-red-300 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            Delete subscription
          </button>
        </form>
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "warn" | "danger";
}) {
  return (
    <div
      className={[
        "rounded-lg border bg-card p-4",
        tone === "warn" ? "border-amber-200" : "",
        tone === "danger" ? "border-red-200" : "",
      ].join(" ")}
    >
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
    </div>
  );
}

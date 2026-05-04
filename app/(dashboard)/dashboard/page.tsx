import Link from "next/link";

import { SubscriptionCard } from "@/components/subscriptions/subscription-card";
import { listSubscriptionsForUser } from "@/lib/db/queries/subscriptions";
import { daysUntil } from "@/lib/format";
import { getCurrentUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const subs = await listSubscriptionsForUser(user.id);

  if (subs.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Your AI credits, subscriptions, and renewals at a glance.
          </p>
        </div>
        <div className="rounded-lg border border-dashed p-12 text-center">
          <h2 className="text-lg font-medium">No subscriptions yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Add your first AI account to start tracking credits and renewals.
          </p>
          <Link
            href="/subscriptions/new"
            className="mt-4 inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Add subscription
          </Link>
        </div>
      </div>
    );
  }

  const upcoming = subs.filter((s) => {
    const d = daysUntil(s.renewalDate);
    return d !== null && d >= 0 && d <= 7 && s.status === "active";
  });
  const overdue = subs.filter((s) => {
    const d = daysUntil(s.renewalDate);
    return d !== null && d < 0 && s.status === "active";
  });

  const totalMonthly = subs.reduce((acc, s) => {
    if (s.status !== "active") return acc;
    const cost = Number(s.planMonthlyCostUsd ?? s.monthlyCostUsd ?? 0);
    return acc + (Number.isFinite(cost) ? cost : 0);
  }, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Sorted by next renewal.
          </p>
        </div>
        <Link
          href="/subscriptions/new"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          + Add
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Active subscriptions" value={String(subs.filter((s) => s.status === "active").length)} />
        <Stat
          label="Renewing this week"
          value={String(upcoming.length)}
          tone={upcoming.length ? "warn" : undefined}
        />
        <Stat
          label="Monthly spend"
          value={`$${totalMonthly.toFixed(0)}`}
        />
      </div>

      {overdue.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-medium text-red-700">
            Overdue ({overdue.length})
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {overdue.map((s) => (
              <SubscriptionCard key={s.id} s={s} />
            ))}
          </div>
        </section>
      )}

      {upcoming.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-medium text-amber-700">
            Renewing this week ({upcoming.length})
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((s) => (
              <SubscriptionCard key={s.id} s={s} />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-2">
        <h2 className="text-sm font-medium text-muted-foreground">
          All subscriptions ({subs.length})
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {subs.map((s) => (
            <SubscriptionCard key={s.id} s={s} />
          ))}
        </div>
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
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}

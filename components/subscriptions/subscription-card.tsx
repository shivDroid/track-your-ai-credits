import Link from "next/link";

import { daysUntil, formatBalance, formatRenewal, formatUsd } from "@/lib/format";
import type { SubscriptionWithRefs } from "@/lib/db/queries/subscriptions";

export function SubscriptionCard({ s }: { s: SubscriptionWithRefs }) {
  const days = daysUntil(s.renewalDate);
  const overdue = days !== null && days < 0;
  const soon = days !== null && days >= 0 && days <= 7;
  const cost = s.planMonthlyCostUsd ?? s.monthlyCostUsd;

  return (
    <Link
      href={`/subscriptions/${s.id}`}
      className="group block rounded-lg border bg-card p-4 transition hover:border-primary/40 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-medium">{s.label}</h3>
            {s.isStudentPlan ? (
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                student
              </span>
            ) : null}
            {s.status === "cancelled" ? (
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                cancelled
              </span>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <span>{s.platformName}</span>
            <span>•</span>
            <span>{s.planName ?? s.customPlanName ?? "Custom plan"}</span>
            {s.purposeTag ? (
              <>
                <span>•</span>
                <span className="rounded bg-muted px-1.5 py-0.5">
                  {s.purposeTag}
                </span>
              </>
            ) : null}
          </div>
        </div>
        <span
          className={[
            "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
            overdue
              ? "bg-red-100 text-red-800"
              : soon
                ? "bg-amber-100 text-amber-800"
                : "bg-muted text-muted-foreground",
          ].join(" ")}
        >
          {formatRenewal(s.renewalDate)}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div>
          <div className="text-xs text-muted-foreground">Balance</div>
          <div className="font-medium">{formatBalance(s.currentBalance)}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Cost</div>
          <div className="font-medium">{formatUsd(cost)}/mo</div>
        </div>
      </div>
    </Link>
  );
}

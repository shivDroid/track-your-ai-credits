import Link from "next/link";
import { redirect } from "next/navigation";

import { SubscriptionCard } from "@/components/subscriptions/subscription-card";
import { listSubscriptionsForUser } from "@/lib/db/queries/subscriptions";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata = { title: "Subscriptions" };

export default async function SubscriptionsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const subs = await listSubscriptionsForUser(user.id);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Subscriptions
          </h1>
          <p className="text-sm text-muted-foreground">
            {subs.length} total — sorted by next renewal.
          </p>
        </div>
        <Link
          href="/subscriptions/new"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          + Add
        </Link>
      </div>

      {subs.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center text-sm text-muted-foreground">
          No subscriptions yet.{" "}
          <Link
            href="/subscriptions/new"
            className="font-medium text-foreground underline-offset-2 hover:underline"
          >
            Add your first
          </Link>
          .
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {subs.map((s) => (
            <SubscriptionCard key={s.id} s={s} />
          ))}
        </div>
      )}
    </div>
  );
}

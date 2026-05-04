import Link from "next/link";

export const metadata = { title: "Dashboard" };

export default function DashboardPage() {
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

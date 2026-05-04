import { listPlatformsWithPlans } from "@/lib/db/queries/catalog";
import { createSubscription } from "@/server-actions/subscriptions";
import { NewSubscriptionForm } from "@/components/subscriptions/new-subscription-form";

export const metadata = { title: "Add subscription" };

export default async function NewSubscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const platforms = await listPlatformsWithPlans();
  const display = platforms.map((p) => ({
    id: p.id,
    name: p.name,
    plans: p.plans.map((pl) => ({
      id: pl.id,
      name: pl.name,
      monthlyCostUsd: pl.monthlyCostUsd,
      includedCredits: pl.includedCredits,
      isStudentPlan: pl.isStudentPlan,
    })),
  }));

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Add subscription
        </h1>
        <p className="text-sm text-muted-foreground">
          Track an AI account&apos;s plan, credit balance, and renewal date.
        </p>
      </div>

      <NewSubscriptionForm
        platforms={display}
        action={createSubscription}
        errorMessage={params.error}
      />
    </div>
  );
}

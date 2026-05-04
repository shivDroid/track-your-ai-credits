"use client";

import { useMemo, useState } from "react";

type PlanOption = {
  id: string;
  name: string;
  monthlyCostUsd: string | null;
  includedCredits: number | null;
  isStudentPlan: boolean;
};

export type PlatformOption = {
  id: string;
  name: string;
  plans: PlanOption[];
};

export function NewSubscriptionForm({
  platforms,
  action,
  errorMessage,
}: {
  platforms: PlatformOption[];
  action: (formData: FormData) => void | Promise<void>;
  errorMessage?: string;
}) {
  const [platformId, setPlatformId] = useState<string>("");
  const [useCustom, setUseCustom] = useState(false);
  const [planId, setPlanId] = useState<string>("");

  const plans = useMemo(
    () => platforms.find((p) => p.id === platformId)?.plans ?? [],
    [platforms, platformId],
  );

  return (
    <form action={action} className="space-y-5">
      {errorMessage && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {errorMessage}
        </div>
      )}

      <div className="space-y-2">
        <label className="text-sm font-medium">Platform</label>
        <select
          name="platformId"
          required
          value={platformId}
          onChange={(e) => {
            setPlatformId(e.target.value);
            setPlanId("");
          }}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
        >
          <option value="">Pick a platform…</option>
          {platforms.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {platformId && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Plan</label>
            <button
              type="button"
              onClick={() => {
                setUseCustom((v) => !v);
                setPlanId("");
              }}
              className="text-xs text-muted-foreground underline-offset-2 hover:underline"
            >
              {useCustom ? "Pick from catalog" : "Enter custom plan"}
            </button>
          </div>

          {!useCustom ? (
            <select
              name="planId"
              required
              value={planId}
              onChange={(e) => setPlanId(e.target.value)}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            >
              <option value="">Pick a plan…</option>
              {plans.map((pl) => (
                <option key={pl.id} value={pl.id}>
                  {pl.name}
                  {pl.monthlyCostUsd !== null
                    ? ` — $${Number(pl.monthlyCostUsd).toFixed(0)}/mo`
                    : ""}
                  {pl.isStudentPlan ? " (student)" : ""}
                </option>
              ))}
            </select>
          ) : (
            <div className="grid gap-3 rounded-md border border-dashed p-3 sm:grid-cols-3">
              <div className="sm:col-span-3">
                <label className="text-xs text-muted-foreground">
                  Custom plan name
                </label>
                <input
                  type="text"
                  name="customPlanName"
                  required
                  placeholder="e.g. Veo Ultra (early access)"
                  className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">
                  Monthly cost (USD)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  name="customMonthlyCostUsd"
                  placeholder="0"
                  className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs text-muted-foreground">
                  Included credits
                </label>
                <input
                  type="number"
                  min="0"
                  name="customIncludedCredits"
                  placeholder="e.g. 10000"
                  className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}
        </div>
      )}

      <div className="space-y-2">
        <label className="text-sm font-medium">Account label</label>
        <input
          type="text"
          name="label"
          required
          maxLength={80}
          placeholder="e.g. Veo — Personal Gmail"
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
        />
        <p className="text-xs text-muted-foreground">
          Helps you tell your accounts apart. Don&apos;t include passwords or
          tokens.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium">Renewal date</label>
          <input
            type="date"
            name="renewalDate"
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Current balance</label>
          <input
            type="number"
            step="0.01"
            min="0"
            name="currentBalance"
            placeholder="credits remaining"
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Purpose tag</label>
        <input
          type="text"
          name="purposeTag"
          maxLength={60}
          placeholder="e.g. client work, experiments"
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
        />
      </div>

      <div className="flex items-center justify-end gap-2">
        <a
          href="/dashboard"
          className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted"
        >
          Cancel
        </a>
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Add subscription
        </button>
      </div>
    </form>
  );
}

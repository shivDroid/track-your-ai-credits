export function formatUsd(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  const n = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(n)) return "—";
  if (n === 0) return "Free";
  return `$${n.toFixed(n < 100 ? 2 : 0)}`;
}

export function formatBalance(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return "—";
  const n = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString();
}

export function daysUntil(
  dateString: string | Date | null | undefined,
): number | null {
  if (!dateString) return null;
  const d =
    typeof dateString === "string" ? new Date(dateString + "T00:00:00") : dateString;
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = d.getTime() - start.getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

export function formatRenewal(
  dateString: string | Date | null | undefined,
): string {
  if (!dateString) return "No renewal set";
  const days = daysUntil(dateString);
  if (days === null) return "—";
  if (days < 0) return `Expired ${Math.abs(days)}d ago`;
  if (days === 0) return "Renews today";
  if (days === 1) return "Renews tomorrow";
  if (days < 30) return `Renews in ${days}d`;
  const d = typeof dateString === "string" ? new Date(dateString + "T00:00:00") : dateString;
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

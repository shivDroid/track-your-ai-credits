const REDACT_KEYS = new Set([
  "account_email",
  "accountEmail",
  "account_email_encrypted",
  "accountEmailEncrypted",
  "current_balance",
  "currentBalance",
  "balance",
  "notes",
  "label",
  "service_role_key",
  "anon_key",
  "password",
  "token",
  "access_token",
  "refresh_token",
]);

function redactValue(v: unknown): unknown {
  if (v === null || v === undefined) return v;
  if (Array.isArray(v)) return v.map(redactValue);
  if (typeof v === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      out[k] = REDACT_KEYS.has(k) ? "[REDACTED]" : redactValue(val);
    }
    return out;
  }
  return v;
}

export function redact<T>(input: T): T {
  return redactValue(input) as T;
}

export function safeLog(...args: unknown[]) {
  // Use this instead of console.log for any object that might contain user data.
  console.log(...args.map((a) => (typeof a === "object" ? redact(a) : a)));
}

/**
 * One-shot smoke test: verifies RESEND_API_KEY works by sending a hello-world
 * email. Run with: pnpm tsx scripts/test-email.ts <recipient-email>
 *
 * Note: in dev mode (using onboarding@resend.dev), Resend will only deliver to
 * the email address you signed up to Resend with.
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import { Resend } from "resend";

async function main() {
  const to = process.argv[2];
  if (!to) {
    console.error("Usage: pnpm tsx scripts/test-email.ts <recipient-email>");
    process.exit(1);
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set in .env.local");
    process.exit(1);
  }

  const resend = new Resend(apiKey);
  const from = process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev";

  console.log(`→ Sending test email from ${from} to ${to}…`);
  const { data, error } = await resend.emails.send({
    from,
    to,
    subject: "Track-your-AI-credits — Resend smoke test",
    html: `
      <p>Hi,</p>
      <p>If you're reading this, your <strong>Resend integration works</strong>.</p>
      <p>This was sent by <code>scripts/test-email.ts</code> as part of the
      foundation PR for the AI credits tracker.</p>
    `,
  });

  if (error) {
    console.error("✗ Resend error:", error);
    process.exit(1);
  }

  console.log("✓ Sent. Resend message id:", data?.id);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

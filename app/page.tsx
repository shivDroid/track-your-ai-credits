import Link from "next/link";

export default function HomePage() {
  return (
    <main className="container flex min-h-screen flex-col items-center justify-center gap-6 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">
        Track Your AI Credits
      </h1>
      <p className="max-w-md text-muted-foreground">
        Keep every subscription, credit pool, and renewal date in one place.
        Never let credits expire unused again.
      </p>
      <Link
        href="/login"
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
      >
        Sign in
      </Link>
    </main>
  );
}

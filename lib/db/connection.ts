import postgres from "postgres";

type PostgresOptions = Parameters<typeof postgres>[1];

export function buildPostgresOptions(): {
  url: string;
  options: PostgresOptions;
} {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set");
  }
  const parsed = new URL(databaseUrl);
  const options: PostgresOptions = {
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 5432,
    database: parsed.pathname.replace(/^\//, "") || "postgres",
    username: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    prepare: false,
    max: 10,
    idle_timeout: 20,
  };
  return { url: databaseUrl, options };
}

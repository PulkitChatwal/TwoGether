import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { env } from "@/lib/env";
import * as schema from "./schema";

/**
 * Drizzle client backed by Neon's serverless HTTP driver — edge/serverless
 * friendly (no persistent connection).
 *
 * Neon's HTTP driver is lazy: `neon(url)` just builds a query function and does
 * NOT open a connection until a query runs. That lets us always hand the
 * Drizzle adapter a real Postgres instance (so Auth.js can detect the dialect
 * and `next build` succeeds) even when DATABASE_URL is unset. With no real DB
 * configured, the marketing pages still work; the first actual query fails with
 * a clear "configure Neon" message rather than a cryptic driver error.
 */
const PLACEHOLDER_URL =
  "postgresql://user:password@placeholder.neon.tech/neondb?sslmode=require";

if (!env.DATABASE_URL && env.NODE_ENV !== "production") {
  console.warn(
    "⚠️  DATABASE_URL is not set — DB features are disabled. Add your Neon " +
      "connection string to .env.local (see .env.example).",
  );
}

const sql = neon(env.DATABASE_URL ?? PLACEHOLDER_URL);
export const db = drizzle(sql, { schema });
export { schema };

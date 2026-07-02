import { defineConfig } from "drizzle-kit";

// `drizzle-kit generate` reads the schema only (no DB needed). `migrate`/`push`
// and `studio` require DATABASE_URL — set it in .env.local first.
export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
  strict: true,
  verbose: true,
});

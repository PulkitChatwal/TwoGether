import { z } from "zod";

/**
 * Centralized, validated environment access.
 *
 * Each phase of the build adds its own vars here. To keep the scaffold (Phase 1)
 * runnable *without* any secrets configured, every integration var is optional
 * for now and we expose typed helpers to check whether a feature is configured.
 * As we harden each phase we can flip the relevant vars to `.min(1)` required.
 *
 * NEVER import this file into a Client Component — it reads server-only secrets.
 */
const serverSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  // --- Auth (Phase 2) ---
  AUTH_SECRET: z.string().optional(),
  AUTH_URL: z.string().url().optional(),
  // Google OAuth — sign in without email. Create an OAuth client at
  // console.cloud.google.com (no domain needed for localhost testing).
  AUTH_GOOGLE_ID: z.string().optional(),
  AUTH_GOOGLE_SECRET: z.string().optional(),

  // --- Database: Neon Postgres (Phase 2) ---
  DATABASE_URL: z.string().optional(),

  // --- Email: Resend (Phase 2) ---
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().optional(),

  // --- Media: LiveKit (Phase 3/4) ---
  LIVEKIT_API_KEY: z.string().optional(),
  LIVEKIT_API_SECRET: z.string().optional(),

  // --- Object storage: any S3-compatible provider (Phase 7) ---
  // Works with Supabase Storage, Backblaze B2, MinIO, Cloudflare R2, Storj, …
  // Only the endpoint/region/keys change — no code changes to switch provider.
  STORAGE_ENDPOINT: z.string().url().optional(), // e.g. https://<ref>.supabase.co/storage/v1/s3
  STORAGE_REGION: z.string().optional(), // e.g. us-east-1 (R2: "auto")
  STORAGE_ACCESS_KEY_ID: z.string().optional(),
  STORAGE_SECRET_ACCESS_KEY: z.string().optional(),
  STORAGE_BUCKET: z.string().optional(),
  // Public base URL objects are served from; the object key is appended.
  STORAGE_PUBLIC_URL: z.string().url().optional(),

  // --- Cron cleanup auth (Phase 9) ---
  // Shared secret Vercel Cron sends as `Authorization: Bearer <secret>`.
  CRON_SECRET: z.string().optional(),
});

/** Vars exposed to the browser must be prefixed `NEXT_PUBLIC_`. */
const clientSchema = z.object({
  NEXT_PUBLIC_LIVEKIT_URL: z.string().optional(), // wss://... LiveKit server
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
});

const parsedServer = serverSchema.safeParse(process.env);
if (!parsedServer.success) {
  console.error(
    "❌ Invalid server environment variables:",
    parsedServer.error.flatten().fieldErrors,
  );
  throw new Error("Invalid server environment variables");
}

const parsedClient = clientSchema.safeParse({
  NEXT_PUBLIC_LIVEKIT_URL: process.env.NEXT_PUBLIC_LIVEKIT_URL,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
});
if (!parsedClient.success) {
  console.error(
    "❌ Invalid public environment variables:",
    parsedClient.error.flatten().fieldErrors,
  );
  throw new Error("Invalid public environment variables");
}

export const env = { ...parsedServer.data, ...parsedClient.data };

/** Feature-availability helpers — used to gracefully degrade in dev. */
export const features = {
  db: Boolean(env.DATABASE_URL),
  auth: Boolean(env.AUTH_SECRET && env.DATABASE_URL),
  email: Boolean(env.RESEND_API_KEY && env.EMAIL_FROM),
  googleAuth: Boolean(env.AUTH_GOOGLE_ID && env.AUTH_GOOGLE_SECRET),
  livekit: Boolean(
    env.LIVEKIT_API_KEY &&
      env.LIVEKIT_API_SECRET &&
      env.NEXT_PUBLIC_LIVEKIT_URL,
  ),
  // Private bucket + signed URLs → no public URL needed.
  storage: Boolean(
    env.STORAGE_ENDPOINT &&
      env.STORAGE_ACCESS_KEY_ID &&
      env.STORAGE_SECRET_ACCESS_KEY &&
      env.STORAGE_BUCKET,
  ),
} as const;

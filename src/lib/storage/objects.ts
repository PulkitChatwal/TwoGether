import "server-only";
import {
  DeleteObjectsCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env, features } from "@/lib/env";

/**
 * Object storage via any S3-compatible provider — configured entirely through
 * STORAGE_* env vars (see .env.example). Verified with Supabase Storage;
 * Backblaze B2, MinIO, Cloudflare R2, and Storj work the same way.
 *
 * Storage is OPTIONAL: without it, screenshot capture still works client-side
 * (download only) — only the shared "memories" gallery needs it to persist.
 *
 * `forcePathStyle` is on because Supabase/MinIO require path-style addressing;
 * R2 and B2 accept it too, so it's a safe default across providers.
 */
let client: S3Client | null = null;

function s3(): S3Client {
  if (!client) {
    client = new S3Client({
      region: env.STORAGE_REGION ?? "auto",
      endpoint: env.STORAGE_ENDPOINT,
      forcePathStyle: true,
      credentials: {
        accessKeyId: env.STORAGE_ACCESS_KEY_ID!,
        secretAccessKey: env.STORAGE_SECRET_ACCESS_KEY!,
      },
    });
  }
  return client;
}

export const isStorageConfigured = features.storage;

/**
 * Upload an image buffer and return its object key. Throws if storage isn't
 * configured — callers check `isStorageConfigured` first and degrade.
 *
 * Note: we DON'T return a public URL. Couple screenshots are private — the
 * bucket stays private and images are served via short-lived signed URLs
 * (see `getScreenshotUrl`), so a leaked link can't expose memories forever.
 */
export async function uploadScreenshot(
  key: string,
  body: Buffer,
  contentType = "image/png",
): Promise<string> {
  if (!features.storage || !env.STORAGE_BUCKET) {
    throw new Error("Object storage is not configured.");
  }

  await s3().send(
    new PutObjectCommand({
      Bucket: env.STORAGE_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "private, max-age=31536000, immutable",
    }),
  );

  return key;
}

/**
 * A time-limited signed URL to view a private object. Generated per-request
 * for authenticated room members when rendering the gallery. Default 1h.
 */
export async function getScreenshotUrl(
  key: string,
  expiresInSeconds = 3600,
): Promise<string> {
  if (!features.storage || !env.STORAGE_BUCKET) return "";
  return getSignedUrl(
    s3(),
    new GetObjectCommand({ Bucket: env.STORAGE_BUCKET, Key: key }),
    { expiresIn: expiresInSeconds },
  );
}

/**
 * Delete objects by key (delete-my-data + cron cleanup). No-op when storage
 * isn't configured. Best-effort, batched at the S3 limit of 1000.
 */
export async function deleteScreenshots(keys: string[]): Promise<void> {
  if (!features.storage || !env.STORAGE_BUCKET || keys.length === 0) return;

  for (let i = 0; i < keys.length; i += 1000) {
    const batch = keys.slice(i, i + 1000);
    await s3().send(
      new DeleteObjectsCommand({
        Bucket: env.STORAGE_BUCKET,
        Delete: { Objects: batch.map((Key) => ({ Key })) },
      }),
    );
  }
}

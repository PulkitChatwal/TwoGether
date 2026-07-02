import { env } from "@/lib/env";

/**
 * Client-safe LiveKit config. Only reads the NEXT_PUBLIC_ ws URL — never the
 * API secret. Safe to import from Client Components (Phase 4).
 */
export const LIVEKIT_URL = env.NEXT_PUBLIC_LIVEKIT_URL ?? "";

export const isLiveKitConfigured = Boolean(LIVEKIT_URL);

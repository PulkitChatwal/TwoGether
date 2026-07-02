import "server-only";
import { AccessToken } from "livekit-server-sdk";
import { env } from "@/lib/env";

/**
 * Mints a LiveKit access token (a signed JWT) that lets a specific user join a
 * specific room. Works identically against LiveKit Cloud or a self-hosted
 * server — only the API key/secret + ws URL differ (see .env).
 *
 * SECURITY: only ever call this from trusted server code AFTER verifying the
 * caller is authenticated and is a member of the room. The token embeds the
 * room name + permissions; anyone holding it can join, so never mint one for
 * an unverified request.
 */
export type LiveKitGrant = {
  /** Stable per-user identity in the room (we use the DB user id). */
  identity: string;
  /** Display name shown to other participants. */
  name?: string;
  /** LiveKit room name — we use the room's slug. */
  roomName: string;
  /** Whether this participant may publish audio/video/screen. Default true. */
  canPublish?: boolean;
  /** Optional metadata (JSON string) attached to the participant. */
  metadata?: string;
  /** Token lifetime in seconds. Default 6h — a long call shouldn't expire. */
  ttlSeconds?: number;
};

export async function createLiveKitToken(grant: LiveKitGrant): Promise<string> {
  if (!env.LIVEKIT_API_KEY || !env.LIVEKIT_API_SECRET) {
    throw new Error(
      "LiveKit is not configured. Set LIVEKIT_API_KEY and LIVEKIT_API_SECRET " +
        "in .env.local (see .env.example / README for LiveKit Cloud setup).",
    );
  }

  const {
    identity,
    name,
    roomName,
    canPublish = true,
    metadata,
    ttlSeconds = 6 * 60 * 60,
  } = grant;

  const at = new AccessToken(env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET, {
    identity,
    name,
    metadata,
    ttl: ttlSeconds,
  });

  at.addGrant({
    room: roomName,
    roomJoin: true,
    canPublish,
    canSubscribe: true,
    // Data channels power reactions, the synced screenshot, and the game.
    canPublishData: true,
  });

  return at.toJwt();
}

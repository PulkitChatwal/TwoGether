import "server-only";
import { RoomServiceClient } from "livekit-server-sdk";
import { env } from "@/lib/env";

/**
 * Live participant identities in a LiveKit room. Used to enforce the room's
 * max-participant cap across BOTH accounts and guests (guests have no DB
 * membership row, so counting DB members isn't enough).
 *
 * Returns [] if the room doesn't exist yet or LiveKit isn't configured — a
 * transient LiveKit error must never block someone from joining.
 */
export async function listParticipantIdentities(
  roomName: string,
): Promise<string[]> {
  if (!env.LIVEKIT_API_KEY || !env.LIVEKIT_API_SECRET) return [];

  const httpUrl = (env.NEXT_PUBLIC_LIVEKIT_URL ?? "")
    .replace(/^wss:/, "https:")
    .replace(/^ws:/, "http:");

  try {
    const svc = new RoomServiceClient(
      httpUrl,
      env.LIVEKIT_API_KEY,
      env.LIVEKIT_API_SECRET,
    );
    // Fail-open with a short timeout: the capacity check must never delay a
    // legitimate join. If LiveKit is slow/unreachable, we return [] (allow).
    const participants = await Promise.race([
      svc.listParticipants(roomName),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("livekit-timeout")), 2500),
      ),
    ]);
    return participants.map((p) => p.identity);
  } catch {
    // Room not created yet (no one connected), timeout, or transient error.
    return [];
  }
}

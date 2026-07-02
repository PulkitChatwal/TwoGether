import { NextResponse } from "next/server";
import { cleanupExpiredInvites, cleanupStaleRooms } from "@/lib/rooms/cleanup";
import { env } from "@/lib/env";

export const runtime = "nodejs";
// Never cache — this mutates data.
export const dynamic = "force-dynamic";

/**
 * TTL cleanup — invoked by Vercel Cron (see vercel.json). When CRON_SECRET is
 * set, Vercel sends it as `Authorization: Bearer <secret>`; we reject anything
 * else so the endpoint can't be triggered by randoms.
 *
 * Free-tier note: Vercel Hobby allows cron jobs but runs them roughly daily —
 * fine for TTL cleanup at couple-app scale.
 */
export async function GET(req: Request) {
  if (env.CRON_SECRET) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const [invitesRemoved, roomsRemoved] = await Promise.all([
      cleanupExpiredInvites(),
      cleanupStaleRooms(),
    ]);
    return NextResponse.json({ ok: true, invitesRemoved, roomsRemoved });
  } catch (err) {
    console.error("Cleanup cron failed:", err);
    return NextResponse.json({ error: "Cleanup failed" }, { status: 500 });
  }
}

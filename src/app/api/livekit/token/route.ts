import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { roomMembers, rooms } from "@/lib/db/schema";
import { createLiveKitToken } from "@/lib/livekit/token";
import { listParticipantIdentities } from "@/lib/livekit/rooms";
import { readGuestSession } from "@/lib/auth/guest";
import { env } from "@/lib/env";

// Uses the DB + LiveKit server SDK — Node runtime.
export const runtime = "nodejs";

const bodySchema = z.object({
  room: z.string().min(1).max(64),
});

/**
 * POST /api/livekit/token
 * Body: { room: "<room-slug>" }
 *
 * The single choke point that authorizes joining a call. Grants a short-lived
 * token to either (a) an authenticated owner/member, or (b) a guest who
 * redeemed a valid invite (guest cookie scoped to this room). Also enforces the
 * room's 2–6 capacity across accounts + guests via the live participant count.
 */
export async function POST(req: Request) {
  if (!env.LIVEKIT_API_KEY || !env.NEXT_PUBLIC_LIVEKIT_URL) {
    return NextResponse.json(
      { error: "LiveKit is not configured on the server." },
      { status: 503 },
    );
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const room = await db.query.rooms.findFirst({
    where: eq(rooms.slug, parsed.data.room),
  });
  if (!room) {
    return NextResponse.json({ error: "Room not found." }, { status: 404 });
  }

  // Resolve identity: authenticated member/owner first, else a valid guest.
  let identity: string | null = null;
  let displayName = "Guest";

  const session = await auth();
  if (session?.user?.id) {
    const isOwner = room.ownerId === session.user.id;
    const membership = isOwner
      ? true
      : Boolean(
          await db.query.roomMembers.findFirst({
            where: and(
              eq(roomMembers.roomId, room.id),
              eq(roomMembers.userId, session.user.id),
            ),
          }),
        );
    if (membership) {
      identity = session.user.id;
      displayName = session.user.name ?? session.user.email ?? "You";
    }
  }

  if (!identity) {
    const guest = await readGuestSession();
    if (guest && guest.roomId === room.id) {
      identity = guest.gid;
      displayName = guest.name;
    }
  }

  if (!identity) {
    return NextResponse.json(
      { error: "You're not a member of this room." },
      { status: 403 },
    );
  }

  // Capacity: cap at room.maxParticipants across members + guests. Allow if the
  // requester is already connected (a reconnect shouldn't be blocked).
  const present = await listParticipantIdentities(room.slug);
  if (present.length >= room.maxParticipants && !present.includes(identity)) {
    return NextResponse.json(
      { error: "This room is full right now." },
      { status: 403 },
    );
  }

  const token = await createLiveKitToken({
    identity,
    name: displayName,
    roomName: room.slug,
  });

  return NextResponse.json({
    token,
    serverUrl: env.NEXT_PUBLIC_LIVEKIT_URL,
    room: { slug: room.slug, name: room.name },
  });
}

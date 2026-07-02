import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { roomMembers, rooms, screenshots, type Room } from "@/lib/db/schema";
import { deleteScreenshots } from "@/lib/storage/objects";
import { generateRoomSlug } from "./ids";

/** Create a room owned by `ownerId` and add them as the owner-member. */
export async function createRoom(input: {
  ownerId: string;
  name: string;
  maxParticipants?: number;
}): Promise<Room> {
  const name = input.name.trim().slice(0, 60) || "Our Room";
  const max = Math.min(6, Math.max(2, input.maxParticipants ?? 6));

  // Retry a couple times in the (astronomically unlikely) event of a slug clash.
  for (let attempt = 0; attempt < 3; attempt++) {
    const slug = generateRoomSlug();
    try {
      const [room] = await db
        .insert(rooms)
        .values({ slug, name, ownerId: input.ownerId, maxParticipants: max })
        .returning();

      await db
        .insert(roomMembers)
        .values({ roomId: room!.id, userId: input.ownerId, role: "owner" })
        .onConflictDoNothing();

      return room!;
    } catch (err) {
      // Unique-violation on slug → retry with a fresh one.
      if (attempt === 2) throw err;
    }
  }
  throw new Error("Failed to create room");
}

export async function getRoomBySlug(slug: string): Promise<Room | undefined> {
  return db.query.rooms.findFirst({ where: eq(rooms.slug, slug) });
}

export async function isMember(
  roomId: string,
  userId: string,
): Promise<boolean> {
  const m = await db.query.roomMembers.findFirst({
    where: and(
      eq(roomMembers.roomId, roomId),
      eq(roomMembers.userId, userId),
    ),
  });
  return Boolean(m);
}

/** Current member count — used to enforce the 2–6 capacity on join. */
export async function memberCount(roomId: string): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(roomMembers)
    .where(eq(roomMembers.roomId, roomId));
  return row?.count ?? 0;
}

/**
 * Add a user to a room (idempotent). Enforces the room's max-participant cap.
 * Returns "added" | "already" | "full".
 */
export async function addMember(
  room: Room,
  userId: string,
): Promise<"added" | "already" | "full"> {
  if (await isMember(room.id, userId)) return "already";
  if ((await memberCount(room.id)) >= room.maxParticipants) return "full";

  await db
    .insert(roomMembers)
    .values({ roomId: room.id, userId, role: "member" })
    .onConflictDoNothing();

  // Bump activity for TTL cleanup (Phase 9).
  await db
    .update(rooms)
    .set({ lastActiveAt: new Date() })
    .where(eq(rooms.id, room.id));

  return "added";
}

/**
 * Delete-my-data: permanently delete a room and everything tied to it.
 * Only the owner may do this. Removes R2 screenshot objects first, then the
 * room row — members, invites, and screenshot rows fall away via FK cascade.
 */
export async function deleteRoomAndData(
  roomId: string,
  userId: string,
): Promise<boolean> {
  const room = await db.query.rooms.findFirst({ where: eq(rooms.id, roomId) });
  if (!room || room.ownerId !== userId) return false;

  const shots = await db.query.screenshots.findMany({
    where: eq(screenshots.roomId, roomId),
  });
  // Best-effort object deletion; DB rows cascade regardless.
  await deleteScreenshots(shots.map((s) => s.storageKey)).catch((err) => {
    console.error("R2 cleanup failed during room delete:", err);
  });

  await db.delete(rooms).where(eq(rooms.id, roomId));
  return true;
}

/** Rooms the user owns or belongs to, most recently active first. */
export async function listRoomsForUser(userId: string): Promise<Room[]> {
  const memberships = await db
    .select({ room: rooms })
    .from(roomMembers)
    .innerJoin(rooms, eq(roomMembers.roomId, rooms.id))
    .where(eq(roomMembers.userId, userId))
    .orderBy(desc(rooms.lastActiveAt));

  return memberships.map((m) => m.room);
}

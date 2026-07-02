import "server-only";
import { inArray, lt } from "drizzle-orm";
import { db } from "@/lib/db";
import { invites, rooms, screenshots } from "@/lib/db/schema";
import { deleteScreenshots } from "@/lib/storage/objects";

/** Rooms untouched for this many days are considered abandoned. */
const STALE_ROOM_DAYS = 30;

/** Delete invite tokens whose expiry has passed. Returns the count removed. */
export async function cleanupExpiredInvites(): Promise<number> {
  const removed = await db
    .delete(invites)
    .where(lt(invites.expiresAt, new Date()))
    .returning({ id: invites.id });
  return removed.length;
}

/**
 * Delete rooms with no activity for STALE_ROOM_DAYS, plus their R2 objects.
 * Members/invites/screenshot rows cascade with the room. Returns count removed.
 */
export async function cleanupStaleRooms(): Promise<number> {
  const cutoff = new Date(Date.now() - STALE_ROOM_DAYS * 86_400_000);
  const stale = await db.query.rooms.findMany({
    where: lt(rooms.lastActiveAt, cutoff),
  });
  if (stale.length === 0) return 0;

  const staleIds = stale.map((r) => r.id);
  const shots = await db.query.screenshots.findMany({
    where: inArray(screenshots.roomId, staleIds),
  });
  await deleteScreenshots(shots.map((s) => s.storageKey)).catch((err) => {
    console.error("R2 cleanup failed during stale-room sweep:", err);
  });

  await db.delete(rooms).where(inArray(rooms.id, staleIds));
  return stale.length;
}

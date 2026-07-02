import "server-only";
import { and, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { invites, rooms, type Invite, type Room } from "@/lib/db/schema";
import { generateInviteToken } from "./ids";
import { addMember, getRoomBySlug } from "./service";

const DEFAULT_TTL_HOURS = 24;

/** Brief: rate-limit invite generation to 10/hour/user. */
export const INVITE_HOURLY_LIMIT = 10;

/** How many invites a user has created in the last hour (for rate limiting). */
export async function invitesCreatedInLastHour(
  userId: string,
): Promise<number> {
  const since = new Date(Date.now() - 60 * 60 * 1000);
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(invites)
    .where(and(eq(invites.createdBy, userId), gte(invites.createdAt, since)));
  return row?.count ?? 0;
}

/** Create a shareable invite for a room. Default expiry 24h. */
export async function createInvite(input: {
  roomId: string;
  createdBy: string;
  ttlHours?: number;
  maxUses?: number | null;
}): Promise<Invite> {
  const ttlHours = input.ttlHours ?? DEFAULT_TTL_HOURS;
  const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000);

  const [invite] = await db
    .insert(invites)
    .values({
      token: generateInviteToken(),
      roomId: input.roomId,
      createdBy: input.createdBy,
      expiresAt,
      maxUses: input.maxUses ?? null,
    })
    .returning();

  return invite!;
}

export type RedeemResult =
  | { ok: true; room: Room }
  | {
      ok: false;
      reason: "not_found" | "expired" | "revoked" | "used_up" | "room_full";
    };

/**
 * Validate an invite token and, if valid, add the user to the room.
 * Atomically increments useCount so a maxUses cap can't be raced past.
 */
export async function redeemInvite(
  token: string,
  userId: string,
): Promise<RedeemResult> {
  const invite = await db.query.invites.findFirst({
    where: eq(invites.token, token),
  });

  if (!invite) return { ok: false, reason: "not_found" };
  if (invite.revoked) return { ok: false, reason: "revoked" };
  if (invite.expiresAt.getTime() < Date.now()) {
    return { ok: false, reason: "expired" };
  }
  if (invite.maxUses !== null && invite.useCount >= invite.maxUses) {
    return { ok: false, reason: "used_up" };
  }

  const room = await db.query.rooms.findFirst({
    where: eq(rooms.id, invite.roomId),
  });
  if (!room) return { ok: false, reason: "not_found" };

  const result = await addMember(room, userId);
  if (result === "full") return { ok: false, reason: "room_full" };

  // Count a use only when it actually granted access — rejoining a room you're
  // already in shouldn't burn an invite use. Re-check the cap at write time
  // (WHERE guard) so two simultaneous redemptions can't both slip past maxUses.
  if (result === "added") {
    await db
      .update(invites)
      .set({ useCount: sql`${invites.useCount} + 1` })
      .where(
        invite.maxUses === null
          ? eq(invites.id, invite.id)
          : and(
              eq(invites.id, invite.id),
              lt(invites.useCount, invite.maxUses),
            ),
      );
  }

  return { ok: true, room };
}

export type PeekResult =
  | { ok: true; room: Room; invite: Invite }
  | { ok: false; reason: "not_found" | "expired" | "revoked" | "used_up" };

/** Validate an invite WITHOUT consuming it — used to render the guest-join screen. */
export async function peekInvite(token: string): Promise<PeekResult> {
  const invite = await db.query.invites.findFirst({
    where: eq(invites.token, token),
  });
  if (!invite) return { ok: false, reason: "not_found" };
  if (invite.revoked) return { ok: false, reason: "revoked" };
  if (invite.expiresAt.getTime() < Date.now()) {
    return { ok: false, reason: "expired" };
  }
  if (invite.maxUses !== null && invite.useCount >= invite.maxUses) {
    return { ok: false, reason: "used_up" };
  }
  const room = await db.query.rooms.findFirst({
    where: eq(rooms.id, invite.roomId),
  });
  if (!room) return { ok: false, reason: "not_found" };
  return { ok: true, room, invite };
}

/**
 * Consume one invite use for a guest join (no DB user created). Validates, then
 * atomically increments useCount with the same race-safe cap guard as members.
 */
export async function consumeInviteAsGuest(token: string): Promise<RedeemResult> {
  const peek = await peekInvite(token);
  if (!peek.ok) return peek;

  await db
    .update(invites)
    .set({ useCount: sql`${invites.useCount} + 1` })
    .where(
      peek.invite.maxUses === null
        ? eq(invites.id, peek.invite.id)
        : and(
            eq(invites.id, peek.invite.id),
            lt(invites.useCount, peek.invite.maxUses),
          ),
    );

  // Bump activity so the room isn't swept as stale.
  await db
    .update(rooms)
    .set({ lastActiveAt: new Date() })
    .where(eq(rooms.id, peek.room.id));

  return { ok: true, room: peek.room };
}

export { getRoomBySlug };

"use server";

import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { rooms } from "@/lib/db/schema";
import {
  createInvite,
  invitesCreatedInLastHour,
  INVITE_HOURLY_LIMIT,
} from "@/lib/rooms/invites";
import { getRoomBySlug, isMember } from "@/lib/rooms/service";
import { env } from "@/lib/env";

export type InviteResult =
  | { ok: true; url: string; expiresAt: string }
  | { ok: false; error: string };

/**
 * Generate a fresh invite link for a room. Only members can invite.
 * Rate limiting (max 10/hour/user) is added in Phase 9.
 */
export async function generateInviteAction(slug: string): Promise<InviteResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Please sign in." };

  const room = await getRoomBySlug(slug);
  if (!room) return { ok: false, error: "Room not found." };

  const allowed =
    room.ownerId === session.user.id ||
    (await isMember(room.id, session.user.id));
  if (!allowed) return { ok: false, error: "You're not in this room." };

  // Rate limit: max 10 invite links per user per hour.
  if ((await invitesCreatedInLastHour(session.user.id)) >= INVITE_HOURLY_LIMIT) {
    return {
      ok: false,
      error: "You've made a lot of links recently — try again in a bit.",
    };
  }

  const invite = await createInvite({
    roomId: room.id,
    createdBy: session.user.id,
    ttlHours: 24,
  });

  const origin = resolveOrigin();
  return {
    ok: true,
    url: `${origin}/join/${invite.token}`,
    expiresAt: invite.expiresAt.toISOString(),
  };
}

/**
 * Record the couple's one-time consent to capture shared screenshots in this
 * room. Any member can accept on behalf of the room (both are present in-call).
 */
export async function setScreenshotConsentAction(
  slug: string,
): Promise<{ ok: boolean }> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false };

  const room = await getRoomBySlug(slug);
  if (!room) return { ok: false };

  const allowed =
    room.ownerId === session.user.id ||
    (await isMember(room.id, session.user.id));
  if (!allowed) return { ok: false };

  await db
    .update(rooms)
    .set({ screenshotConsent: true })
    .where(eq(rooms.id, room.id));
  return { ok: true };
}

function resolveOrigin(): string {
  if (env.NEXT_PUBLIC_APP_URL) return env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  const h = headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

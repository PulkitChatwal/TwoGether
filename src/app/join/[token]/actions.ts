"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { consumeInviteAsGuest } from "@/lib/rooms/invites";
import { createGuestToken, setGuestCookie } from "@/lib/auth/guest";

const schema = z.object({
  token: z.string().min(1),
  name: z.string().trim().min(1, "Please enter your name").max(40),
});

export type GuestJoinState = { error?: string };

const REASON_MSG: Record<string, string> = {
  not_found: "This invite link isn't valid anymore.",
  expired: "This invite has expired — ask for a new one.",
  revoked: "This invite was turned off — ask for a new one.",
  used_up: "This invite is all used up — ask for a fresh link.",
  room_full: "This room is full right now.",
};

/**
 * Join a room as a guest — no account, no email. Validates + consumes one
 * invite use, then drops a signed guest cookie scoped to the room.
 */
export async function joinAsGuestAction(
  _prev: GuestJoinState,
  formData: FormData,
): Promise<GuestJoinState> {
  const parsed = schema.safeParse({
    token: formData.get("token"),
    name: formData.get("name"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid details." };
  }

  const result = await consumeInviteAsGuest(parsed.data.token);
  if (!result.ok) {
    return { error: REASON_MSG[result.reason] ?? REASON_MSG.not_found };
  }

  const gid = `guest_${crypto.randomUUID()}`;
  const cookie = await createGuestToken({
    gid,
    name: parsed.data.name,
    slug: result.room.slug,
    roomId: result.room.id,
  });
  setGuestCookie(cookie);

  redirect(`/room/${result.room.slug}`);
}

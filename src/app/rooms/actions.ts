"use server";

import { revalidatePath } from "next/cache";
import { auth, signOut } from "@/auth";
import { deleteRoomAndData, getRoomBySlug } from "@/lib/rooms/service";

/** Delete-my-data: permanently remove a room + all its memories. Owner only. */
export async function deleteRoomAction(
  slug: string,
): Promise<{ ok: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Please sign in." };

  const room = await getRoomBySlug(slug);
  if (!room) return { ok: false, error: "Room not found." };

  const ok = await deleteRoomAndData(room.id, session.user.id);
  if (!ok) {
    return { ok: false, error: "Only the room's owner can delete it." };
  }

  revalidatePath("/rooms");
  return { ok: true };
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}

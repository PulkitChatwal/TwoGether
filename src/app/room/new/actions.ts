"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import { createRoom } from "@/lib/rooms/service";

const schema = z.object({
  name: z.string().trim().min(1, "Give your room a name").max(60),
});

export type NewRoomState = { error?: string };

export async function createRoomAction(
  _prev: NewRoomState,
  formData: FormData,
): Promise<NewRoomState> {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/room/new");
  }

  const parsed = schema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid name" };
  }

  const room = await createRoom({
    ownerId: session.user.id,
    name: parsed.data.name,
  });

  // Straight into the new room.
  redirect(`/room/${room.slug}`);
}

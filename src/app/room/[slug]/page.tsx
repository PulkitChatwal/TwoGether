import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { getRoomBySlug, isMember } from "@/lib/rooms/service";
import { readGuestSession } from "@/lib/auth/guest";
import { features } from "@/lib/env";
import { RoomClient } from "@/components/call/RoomClient";

export default async function RoomPage({
  params,
}: {
  params: { slug: string };
}) {
  const room = await getRoomBySlug(params.slug);
  if (!room) notFound();

  // Who's entering? An authenticated owner/member, or a valid guest.
  let self: { id: string; name: string } | null = null;

  const session = await auth();
  if (session?.user?.id) {
    const allowed =
      room.ownerId === session.user.id ||
      (await isMember(room.id, session.user.id));
    if (allowed) {
      self = {
        id: session.user.id,
        name: session.user.name ?? session.user.email ?? "You",
      };
    }
  }

  if (!self) {
    const guest = await readGuestSession();
    if (guest && guest.roomId === room.id) {
      self = { id: guest.gid, name: guest.name };
    }
  }

  // Neither a member nor a guest → they need an invite (or to sign in).
  if (!self) {
    redirect(`/login?callbackUrl=/room/${params.slug}`);
  }

  return (
    <RoomClient
      slug={room.slug}
      roomName={room.name}
      livekitConfigured={features.livekit}
      screenshotConsent={room.screenshotConsent}
      self={self}
    />
  );
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { auth } from "@/auth";
import { listRoomsForUser } from "@/lib/rooms/service";
import { Logo } from "@/components/ui/Logo";
import { RoomsList, type RoomDTO } from "./RoomsList";
import { signOutAction } from "./actions";

export default async function RoomsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/rooms");

  const rooms = await listRoomsForUser(session.user.id);
  const dtos: RoomDTO[] = rooms.map((r) => ({
    slug: r.slug,
    name: r.name,
    isOwner: r.ownerId === session.user.id,
    // Fixed locale so server + client render identically (no hydration diff).
    createdLabel: r.createdAt.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  }));

  const firstName = (session.user.name ?? session.user.email ?? "there")
    .split(/[\s@]/)[0];

  return (
    <div className="mx-auto min-h-dvh max-w-5xl px-6 py-8">
      <header className="mb-10 flex items-center justify-between">
        <Logo />
        <div className="flex items-center gap-2">
          <Link href="/room/new" className="btn-primary px-4 py-2 text-sm">
            <Plus className="h-4 w-4" /> New room
          </Link>
          <form action={signOutAction}>
            <button type="submit" className="btn-ghost px-4 py-2 text-sm">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold">
          Welcome back, {firstName}
        </h1>
        <p className="mt-1 text-muted">
          Your rooms are right here, waiting whenever you are.
        </p>
      </div>

      <RoomsList rooms={dtos} />
    </div>
  );
}

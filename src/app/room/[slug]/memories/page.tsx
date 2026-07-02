import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { ArrowLeft, ImageIcon } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { screenshots } from "@/lib/db/schema";
import { getRoomBySlug, isMember } from "@/lib/rooms/service";
import { getScreenshotUrl } from "@/lib/storage/objects";
import { Logo } from "@/components/ui/Logo";

export default async function MemoriesPage({
  params,
}: {
  params: { slug: string };
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/room/${params.slug}/memories`);
  }

  const room = await getRoomBySlug(params.slug);
  if (!room) notFound();

  const allowed =
    room.ownerId === session.user.id ||
    (await isMember(room.id, session.user.id));
  if (!allowed) redirect("/?e=not-a-member");

  const rows = await db.query.screenshots.findMany({
    where: eq(screenshots.roomId, room.id),
    orderBy: desc(screenshots.createdAt),
  });

  // Sign each private object for viewing (1h). Done server-side per request.
  const memories = await Promise.all(
    rows.map(async (m) => ({
      id: m.id,
      createdAt: m.createdAt,
      src: await getScreenshotUrl(m.storageKey),
    })),
  );

  return (
    <div className="mx-auto min-h-dvh max-w-5xl px-6 py-8">
      <header className="mb-10 flex items-center justify-between">
        <Logo />
        <Link
          href={`/room/${room.slug}`}
          className="btn-ghost px-4 py-2 text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to room
        </Link>
      </header>

      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold">Your memories</h1>
        <p className="mt-1 text-muted">
          Every moment you&apos;ve captured in {room.name}.
        </p>
      </div>

      {memories.length === 0 ? (
        <div className="glass flex flex-col items-center rounded-3xl px-6 py-20 text-center shadow-soft">
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blush-500/20 to-plum-500/20 text-blush-300">
            <ImageIcon className="h-6 w-6" />
          </div>
          <h2 className="font-display text-xl font-semibold">
            No memories yet
          </h2>
          <p className="mx-auto mt-2 max-w-xs text-sm text-muted">
            Hop into a call and tap the heart to capture your first one together.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {memories.map((m) => (
            <a
              key={m.id}
              href={m.src}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative overflow-hidden rounded-3xl border border-white/10 shadow-tile transition-transform hover:scale-[1.02]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.src}
                alt="A captured moment"
                className="aspect-[4/3] w-full object-cover"
                loading="lazy"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 text-xs text-white/90">
                {new Date(m.createdAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

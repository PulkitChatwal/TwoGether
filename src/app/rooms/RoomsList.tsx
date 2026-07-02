"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Crown, ImageIcon, Trash2, Video } from "lucide-react";
import { deleteRoomAction } from "./actions";

export type RoomDTO = {
  slug: string;
  name: string;
  isOwner: boolean;
  // Pre-formatted on the server to avoid locale hydration mismatches.
  createdLabel: string;
};

export function RoomsList({ rooms }: { rooms: RoomDTO[] }) {
  const [confirming, setConfirming] = useState<RoomDTO | null>(null);

  if (rooms.length === 0) {
    return (
      <div className="glass flex flex-col items-center rounded-3xl px-6 py-20 text-center shadow-soft">
        <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blush-500/20 to-plum-500/20 text-blush-300">
          <Video className="h-6 w-6" />
        </div>
        <h2 className="font-display text-xl font-semibold">No rooms yet</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm text-muted">
          Make your first cozy little space and send someone the link.
        </p>
        <Link href="/room/new" className="btn-primary mt-6 text-sm">
          Create a room
        </Link>
      </div>
    );
  }

  return (
    <>
      <motion.ul
        initial="hidden"
        animate="show"
        transition={{ staggerChildren: 0.06 }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence>
          {rooms.map((room) => (
            <motion.li
              key={room.slug}
              layout
              variants={{
                hidden: { opacity: 0, y: 16 },
                show: { opacity: 1, y: 0 },
              }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass flex flex-col rounded-3xl p-6 shadow-soft"
            >
              <div className="mb-4 flex items-start justify-between">
                <h3 className="font-display text-lg font-semibold">
                  {room.name}
                </h3>
                {room.isOwner && (
                  <span
                    title="You own this room"
                    className="inline-flex items-center gap-1 rounded-full bg-blush-500/15 px-2 py-0.5 text-xs text-blush-300"
                  >
                    <Crown className="h-3 w-3" /> Owner
                  </span>
                )}
              </div>
              <p className="mb-5 text-xs text-muted">
                Created {room.createdLabel}
              </p>

              <div className="mt-auto flex items-center gap-2">
                <Link
                  href={`/room/${room.slug}`}
                  className="btn-primary flex-1 px-4 py-2 text-sm"
                >
                  <Video className="h-4 w-4" /> Enter
                </Link>
                <Link
                  href={`/room/${room.slug}/memories`}
                  aria-label="Memories"
                  className="btn-ghost px-3 py-2 text-sm"
                >
                  <ImageIcon className="h-4 w-4" />
                </Link>
                {room.isOwner && (
                  <button
                    type="button"
                    aria-label="Delete room"
                    onClick={() => setConfirming(room)}
                    className="rounded-full border border-white/10 bg-white/5 p-2.5 text-muted transition-colors hover:border-blush-500/40 hover:text-blush-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      <DeleteDialog
        room={confirming}
        onClose={() => setConfirming(null)}
      />
    </>
  );
}

function DeleteDialog({
  room,
  onClose,
}: {
  room: RoomDTO | null;
  onClose: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function confirmDelete() {
    if (!room) return;
    setError(undefined);
    startTransition(async () => {
      const res = await deleteRoomAction(room.slug);
      if (res.ok) onClose();
      else setError(res.error ?? "Couldn't delete the room.");
    });
  }

  return (
    <AnimatePresence>
      {room && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-6 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="glass w-full max-w-sm rounded-3xl p-7 text-center shadow-soft"
          >
            <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blush-500/15 text-blush-300">
              <Trash2 className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-semibold">
              Delete &ldquo;{room.name}&rdquo;?
            </h2>
            <p className="mx-auto mt-2 max-w-xs text-sm text-muted">
              This permanently removes the room and every memory captured in it,
              for everyone. This can&apos;t be undone.
            </p>
            {error && (
              <p className="mt-3 text-sm text-blush-300">{error}</p>
            )}
            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                onClick={confirmDelete}
                disabled={pending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-blush-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-blush-700 disabled:opacity-60"
              >
                {pending ? "Deleting…" : "Yes, delete forever"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-ghost w-full text-sm"
              >
                Keep it
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

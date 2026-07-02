"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useReactions } from "./ReactionsContext";
import { EFFECTS } from "@/lib/realtime/effects";

/** Small emoji that float over your own tile. */
const QUICK = ["❤️", "😘", "😂", "🔥", "👏", "🥰", "😮", "🎉"] as const;

export function ReactionPopover({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { send, sendEffect } = useReactions();

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* click-away */}
          <div className="fixed inset-0 z-[55]" onClick={onClose} />

          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="glass fixed bottom-24 left-1/2 z-[56] w-[min(92vw,22rem)] -translate-x-1/2 rounded-3xl p-4 shadow-soft"
          >
            {/* Quick reactions */}
            <p className="mb-2 px-1 text-xs uppercase tracking-wider text-muted/70">
              Quick reaction
            </p>
            <div className="flex flex-wrap justify-center gap-1">
              {QUICK.map((emoji) => (
                <motion.button
                  key={emoji}
                  type="button"
                  aria-label={`React with ${emoji}`}
                  onClick={() => send(emoji)}
                  whileHover={{ scale: 1.2, y: -2 }}
                  whileTap={{ scale: 0.85 }}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-2xl transition-colors hover:bg-white/10"
                >
                  {emoji}
                </motion.button>
              ))}
            </div>

            <div className="my-3 h-px bg-white/10" />

            {/* Big full-screen effects */}
            <p className="mb-2 px-1 text-xs uppercase tracking-wider text-muted/70">
              Send a big one
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {EFFECTS.map((fx) => (
                <motion.button
                  key={fx.id}
                  type="button"
                  aria-label={`Send ${fx.label}`}
                  onClick={() => {
                    sendEffect(fx.id);
                    onClose();
                  }}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.94 }}
                  className="flex flex-col items-center gap-1 rounded-2xl border border-white/10 bg-white/5 py-2.5 transition-colors hover:border-blush-500/30 hover:bg-white/10"
                >
                  <span className="text-2xl">{fx.emoji}</span>
                  <span className="text-xs text-muted">{fx.label}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

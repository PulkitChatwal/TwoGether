"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { TicTacToeBoard } from "./TicTacToeBoard";

/**
 * Slide-in side panel that hosts the game without interrupting the call —
 * video stays visible behind/beside it. For a second game, this shell stays
 * the same; only the board component swaps.
 */
export function GamePanel({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 40 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="pointer-events-auto fixed right-4 top-1/2 z-50 w-[min(92vw,20rem)] -translate-y-1/2"
        >
          <div className="glass rounded-3xl p-6 shadow-soft">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">
                Tic-Tac-Toe
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close game"
                className="rounded-full p-1.5 text-muted transition-colors hover:bg-white/5 hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <TicTacToeBoard />
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

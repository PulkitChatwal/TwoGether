"use client";

import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { useGame } from "./GameContext";
import { cn } from "@/lib/utils";

export function TicTacToeBoard() {
  const { state, status, mySeat, currentSeat, makeMove, reset } = useGame();

  const myTurn = mySeat !== null && currentSeat === mySeat;
  const spectating = mySeat === null;

  return (
    <div className="flex flex-col items-center gap-4">
      <StatusLine
        status={status}
        myTurn={myTurn}
        mySeat={mySeat}
        currentSeat={currentSeat}
        spectating={spectating}
      />

      <div className="relative grid grid-cols-3 gap-2">
        {state.cells.map((cell, i) => {
          const playable = myTurn && cell === null && !status.done;
          return (
            <motion.button
              key={i}
              type="button"
              disabled={!playable}
              onClick={() => makeMove({ index: i })}
              whileHover={playable ? { scale: 1.05 } : undefined}
              whileTap={playable ? { scale: 0.92 } : undefined}
              className={cn(
                "flex h-20 w-20 items-center justify-center rounded-2xl border text-3xl font-semibold transition-colors",
                "border-white/10 bg-white/5",
                playable && "cursor-pointer hover:bg-white/10",
                !playable && cell === null && "cursor-default",
              )}
            >
              <AnimatePresence>
                {cell && (
                  <motion.span
                    initial={{ scale: 0, rotate: -30, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 18 }}
                    className={cn(
                      "font-display",
                      cell === "X" ? "text-blush-400" : "text-plum-500",
                    )}
                  >
                    {cell}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={reset}
        className="btn-ghost mt-1 px-5 py-2 text-sm"
      >
        <RotateCcw className="h-4 w-4" />
        New game
      </button>
    </div>
  );
}

function StatusLine({
  status,
  myTurn,
  mySeat,
  currentSeat,
  spectating,
}: {
  status: { done: boolean; winner: string | null; draw: boolean };
  myTurn: boolean;
  mySeat: string | null;
  currentSeat: string | null;
  spectating: boolean;
}) {
  let text: string;
  let celebrate = false;

  if (status.done) {
    if (status.draw) text = "It's a draw — play again? 🤝";
    else if (status.winner === mySeat) {
      text = "You win! 🎉";
      celebrate = true;
    } else if (spectating) text = `${status.winner} wins!`;
    else text = "So close — they got it 💗";
  } else if (spectating) {
    text = `${currentSeat}'s turn · you're watching`;
  } else {
    text = myTurn ? "Your turn" : "Their turn…";
  }

  return (
    <motion.p
      key={text}
      initial={{ opacity: 0, y: -6 }}
      animate={celebrate ? { opacity: 1, y: 0, scale: [1, 1.12, 1] } : { opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        "text-sm font-medium",
        myTurn && !status.done ? "text-blush-300" : "text-muted",
      )}
    >
      {text}
      {mySeat && !status.done && (
        <span className="ml-1 text-muted/70">(you&apos;re {mySeat})</span>
      )}
    </motion.p>
  );
}

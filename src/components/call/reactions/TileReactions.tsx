"use client";

import { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReactions } from "./ReactionsContext";

/**
 * Overlay that renders floating emoji reactions for one participant, positioned
 * within their video tile. Each emoji gets randomized drift/rotation/scale/
 * timing so a burst never looks robotic.
 */
export function TileReactions({ identity }: { identity: string }) {
  const { reactions } = useReactions();
  const mine = reactions.filter((r) => r.sender === identity);

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      <AnimatePresence>
        {mine.map((r) => (
          <FloatingEmoji key={r.id} emoji={r.emoji} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function FloatingEmoji({ emoji }: { emoji: string }) {
  // Randomize once per instance so each floats its own way.
  const params = useMemo(() => {
    const startX = 30 + Math.random() * 40; // 30–70% across the tile
    const drift = (Math.random() - 0.5) * 60; // horizontal wander in px
    const rotate = (Math.random() - 0.5) * 50; // degrees
    const scale = 0.9 + Math.random() * 0.6;
    const duration = 2.2 + Math.random() * 0.7;
    return { startX, drift, rotate, scale, duration };
  }, []);

  return (
    <motion.span
      initial={{ opacity: 0, y: 0, scale: 0.4, x: 0 }}
      animate={{
        opacity: [0, 1, 1, 0],
        y: -110,
        x: params.drift,
        scale: [0.4, params.scale * 1.15, params.scale],
        rotate: params.rotate,
      }}
      exit={{ opacity: 0 }}
      transition={{
        duration: params.duration,
        ease: "easeOut",
        opacity: { times: [0, 0.15, 0.7, 1] },
      }}
      style={{ left: `${params.startX}%`, bottom: "18%" }}
      className="absolute select-none text-4xl drop-shadow-lg"
    >
      {emoji}
    </motion.span>
  );
}

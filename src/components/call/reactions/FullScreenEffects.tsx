"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { EFFECTS_BY_ID, type EffectDef } from "@/lib/realtime/effects";
import { useReactions } from "./ReactionsContext";

/**
 * Renders active full-screen effects for everyone in the room. Each effect
 * spawns `count` emoji particles that rise/fall/burst across the whole
 * viewport, then clear themselves (context handles removal).
 */
export function FullScreenEffects() {
  const { effects } = useReactions();

  return (
    <div className="pointer-events-none fixed inset-0 z-[75] overflow-hidden">
      {effects.map(({ id, effect }) => {
        const def = EFFECTS_BY_ID[effect];
        return def ? <EffectBurst key={id} def={def} /> : null;
      })}
    </div>
  );
}

function EffectBurst({ def }: { def: EffectDef }) {
  const particles = useMemo(
    () => Array.from({ length: def.count }, (_, i) => makeParticle(def, i)),
    [def],
  );

  return (
    <>
      {particles.map((p, i) => (
        <motion.span
          key={i}
          initial={p.initial}
          animate={p.animate}
          transition={p.transition}
          className="absolute left-0 top-0 select-none drop-shadow-lg"
          style={{ fontSize: p.size }}
        >
          {def.emoji}
        </motion.span>
      ))}
    </>
  );
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);

function makeParticle(def: EffectDef, i: number) {
  const size = rand(28, 56);
  const rotate = rand(-40, 40);

  if (def.style === "rise") {
    const startX = rand(2, 96);
    const sway = rand(-8, 8);
    const dur = rand(2.6, 4);
    return {
      size,
      initial: { x: `${startX}vw`, y: "110vh", opacity: 0, scale: 0.6 },
      animate: {
        x: `${startX + sway}vw`,
        y: "-15vh",
        opacity: [0, 1, 1, 0],
        scale: [0.6, 1, 1],
        rotate,
      },
      transition: {
        duration: dur,
        ease: "easeOut" as const,
        delay: rand(0, 0.8),
        opacity: { times: [0, 0.1, 0.75, 1] },
      },
    };
  }

  if (def.style === "fall") {
    const startX = rand(0, 98);
    const drift = rand(-10, 10);
    const dur = rand(2.4, 3.8);
    return {
      size,
      initial: { x: `${startX}vw`, y: "-15vh", opacity: 0, scale: 0.7 },
      animate: {
        x: `${startX + drift}vw`,
        y: "110vh",
        opacity: [0, 1, 1, 0],
        rotate: rotate * 6,
      },
      transition: {
        duration: dur,
        ease: "easeIn" as const,
        delay: rand(0, 0.9),
        opacity: { times: [0, 0.1, 0.8, 1] },
      },
    };
  }

  // burst — explode outward from the center.
  const angle = (i / def.count) * Math.PI * 2 + rand(-0.3, 0.3);
  const dist = rand(20, 42);
  const endX = 50 + Math.cos(angle) * dist;
  const endY = 50 + Math.sin(angle) * dist;
  return {
    size,
    initial: { x: "50vw", y: "50vh", opacity: 0, scale: 0.3 },
    animate: {
      x: `${endX}vw`,
      y: `${endY}vh`,
      opacity: [0, 1, 1, 0],
      scale: [0.3, 1.2, 1],
      rotate,
    },
    transition: {
      duration: rand(1.8, 2.8),
      ease: "easeOut" as const,
      delay: rand(0, 0.25),
      opacity: { times: [0, 0.15, 0.7, 1] },
    },
  };
}

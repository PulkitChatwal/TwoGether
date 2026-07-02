"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function Hero() {
  return (
    <motion.section
      variants={container}
      initial="hidden"
      animate="show"
      className="relative mx-auto flex max-w-3xl flex-col items-center px-6 pt-20 text-center sm:pt-28"
    >
      <motion.span
        variants={item}
        className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-muted"
      >
        <Sparkles className="h-3.5 w-3.5 text-blush-300" />
        For two — or your closest few
      </motion.span>

      <motion.h1
        variants={item}
        className="font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-7xl"
      >
        Video calls that feel like{" "}
        <span className="bg-gradient-to-r from-blush-300 via-blush-500 to-plum-500 bg-clip-text italic text-transparent">
          being together
        </span>
      </motion.h1>

      <motion.p
        variants={item}
        className="mt-6 max-w-xl text-lg text-muted"
      >
        A private little room for the people you love. Share moments, snap a
        couple photo, play a game — and actually feel close, wherever you are.
      </motion.p>

      <motion.div
        variants={item}
        className="mt-10 flex flex-col items-center gap-3 sm:flex-row"
      >
        <a href="/room/new" className="btn-primary group text-base">
          Create your room
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </a>
        <a href="#features" className="btn-ghost text-base">
          See how it feels
        </a>
      </motion.div>

      <motion.p variants={item} className="mt-4 text-sm text-muted/70">
        No app to download · Free · Just you and yours
      </motion.p>
    </motion.section>
  );
}

"use client";

import { motion } from "framer-motion";
import { Camera, Gamepad2, Heart, MonitorUp, Sparkles, Video } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type Feature = {
  icon: LucideIcon;
  title: string;
  body: string;
};

const FEATURES: Feature[] = [
  {
    icon: Video,
    title: "Just you two",
    body: "A calm, uncluttered call built for 2–6 people. Soft tiles, warm light, no meeting-room energy.",
  },
  {
    icon: Heart,
    title: "Lovable reactions",
    body: "Float hearts and kisses over each other's faces. Little bursts of affection, sent in a tap.",
  },
  {
    icon: Camera,
    title: "Couple screenshots",
    body: "Catch a moment together — one tap composes both your faces into a framed keepsake.",
  },
  {
    icon: Gamepad2,
    title: "Play together",
    body: "Slip into a quick game without leaving the call. Low stakes, high giggles.",
  },
  {
    icon: MonitorUp,
    title: "Share your screen",
    body: "Watch, browse, or plan side by side. Tab audio works everywhere; system audio on Chrome + Windows.",
  },
  {
    icon: Sparkles,
    title: "Memories that keep",
    body: "Every photo you snap lands in a shared gallery — your little archive of togetherness.",
  },
];

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function FeatureGrid() {
  return (
    <section id="features" className="mx-auto max-w-5xl px-6 py-24">
      <motion.h2
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6 }}
        className="mb-12 text-center font-display text-3xl font-semibold sm:text-4xl"
      >
        Everything you need to feel close
      </motion.h2>

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        transition={{ staggerChildren: 0.07 }}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {FEATURES.map(({ icon: Icon, title, body }) => (
          <motion.div
            key={title}
            variants={item}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="glass group rounded-3xl p-6 shadow-soft transition-colors hover:border-blush-500/30"
          >
            <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blush-500/25 to-plum-500/25 text-blush-300 transition-transform group-hover:scale-105">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="mb-1.5 font-display text-lg font-semibold">
              {title}
            </h3>
            <p className="text-sm leading-relaxed text-muted">{body}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Minimal hover/focus tooltip. Used for the screen-share audio caveat so users
 * are informed about the tab-vs-system-audio limitation instead of confused.
 */
export function Tooltip({
  content,
  children,
  className,
}: {
  content: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className={cn("relative inline-flex", className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="glass absolute bottom-full left-1/2 z-[70] mb-2 w-60 -translate-x-1/2 rounded-2xl px-3.5 py-2.5 text-center text-xs leading-relaxed text-muted shadow-soft"
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

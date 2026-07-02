"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart } from "lucide-react";
import { setScreenshotConsentAction } from "@/app/room/[slug]/actions";

/**
 * One-time, per-room consent before the first couple-screenshot. Privacy is
 * built in from the start: no image is ever composited or captured until both
 * people have agreed together.
 */
export function ConsentModal({
  slug,
  open,
  onAgree,
  onClose,
}: {
  slug: string;
  open: boolean;
  onAgree: () => void;
  onClose: () => void;
}) {
  const [saving, setSaving] = useState(false);

  async function agree() {
    setSaving(true);
    const res = await setScreenshotConsentAction(slug);
    setSaving(false);
    if (res.ok) onAgree();
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-6 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="glass w-full max-w-sm rounded-3xl p-7 text-center shadow-soft"
          >
            <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blush-500/25 to-plum-500/25 text-blush-300">
              <Heart className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-semibold">
              Capture this together?
            </h2>
            <p className="mx-auto mt-2 max-w-xs text-sm text-muted">
              A couple screenshot combines everyone&apos;s video into one keepsake.
              By continuing, you both agree to capture shared moments together.
              You can delete any memory later.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                onClick={agree}
                disabled={saving}
                className="btn-primary w-full text-sm disabled:opacity-60"
              >
                {saving ? "One sec…" : "We both agree 💗"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-ghost w-full text-sm"
              >
                Not now
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

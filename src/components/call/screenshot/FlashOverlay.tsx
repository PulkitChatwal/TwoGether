"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useScreenshot } from "./ScreenshotContext";

/** The synchronized "camera flash" that fires on every participant's screen. */
export function FlashOverlay() {
  const { flashing, toast } = useScreenshot();

  return (
    <>
      <AnimatePresence>
        {flashing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.9, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, times: [0, 0.2, 1] }}
            className="pointer-events-none fixed inset-0 z-[80] bg-white"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="pointer-events-none fixed bottom-32 left-1/2 z-[81] -translate-x-1/2"
          >
            <span className="glass rounded-full px-5 py-2.5 text-sm font-medium text-foreground shadow-soft">
              {toast}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

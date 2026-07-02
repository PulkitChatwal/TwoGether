"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import type { TrackReferenceOrPlaceholder } from "@livekit/components-react";
import { VideoTile } from "./VideoTile";

/**
 * Google-Meet-style self view: a small, draggable picture-in-picture window for
 * your own camera, shown while at least one other person is on the call. Snaps
 * inside the viewport; defaults to the bottom-right, clear of the controls.
 */
export function SelfPip({
  trackRef,
}: {
  trackRef: TrackReferenceOrPlaceholder;
}) {
  const constraints = useRef<HTMLDivElement>(null);

  return (
    // Full-screen constraint layer so the PiP can be dragged anywhere on screen
    // but never off it. It's click-through except for the PiP itself.
    <div
      ref={constraints}
      className="pointer-events-none fixed inset-0 z-40 p-3 sm:p-5"
    >
      <motion.div
        drag
        dragConstraints={constraints}
        dragMomentum={false}
        dragElastic={0.08}
        whileDrag={{ scale: 1.04 }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        // Anchored bottom-right by default (above the centered control bar).
        className="pointer-events-auto absolute bottom-16 right-0 w-32 cursor-grab active:cursor-grabbing sm:bottom-2 sm:right-2 sm:w-52"
      >
        {/* aspect-video comes from VideoTile's default (compact, not fill). */}
        <VideoTile trackRef={trackRef} isLocal compact />
      </motion.div>
    </div>
  );
}

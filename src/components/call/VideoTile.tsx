"use client";

import { motion } from "framer-motion";
import { MicOff } from "lucide-react";
import {
  ConnectionQualityIndicator,
  VideoTrack,
  useIsSpeaking,
  useTrackMutedIndicator,
} from "@livekit/components-react";
import type { TrackReferenceOrPlaceholder } from "@livekit/components-react";
import { Track } from "livekit-client";
import { cn } from "@/lib/utils";
import { TileReactions } from "./reactions/TileReactions";

/** Initials avatar shown when a participant's camera is off. */
function Avatar({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-plum-700/60 to-plum-900/60">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/10 font-display text-2xl text-foreground">
        {initials || "♥"}
      </div>
    </div>
  );
}

export function VideoTile({
  trackRef,
  isLocal = false,
  fill = false,
  compact = false,
}: {
  trackRef: TrackReferenceOrPlaceholder;
  isLocal?: boolean;
  /** Fill the parent container (spotlight) instead of a 16:9 tile (grid). */
  fill?: boolean;
  /** Smaller chrome for the picture-in-picture self view. */
  compact?: boolean;
}) {
  const participant = trackRef.participant;
  const speaking = useIsSpeaking(participant);
  const { isMuted: micMuted } = useTrackMutedIndicator({
    participant,
    source: Track.Source.Microphone,
  });

  const name = participant.name || participant.identity || "Guest";
  const cameraOn =
    trackRef.source === Track.Source.Camera &&
    trackRef.publication &&
    !trackRef.publication.isMuted;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
      className={cn(
        "group relative overflow-hidden bg-surface shadow-tile",
        fill ? "h-full w-full rounded-2xl" : "aspect-video w-full rounded-3xl",
        compact ? "rounded-2xl" : "",
        "ring-2 transition-[box-shadow,--tw-ring-color] duration-300",
        speaking ? "ring-blush-500/80 shadow-glow" : "ring-white/5",
      )}
    >
      {cameraOn ? (
        <VideoTrack
          trackRef={trackRef}
          className={cn(
            "h-full w-full object-cover",
            // Mirror your own camera like every other call app does.
            isLocal && "-scale-x-100",
          )}
        />
      ) : (
        <Avatar name={name} />
      )}

      {/* Floating emoji reactions from this participant. */}
      <TileReactions identity={participant.identity} />

      {/* Bottom gradient + name + status */}
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/60 to-transparent",
          compact ? "px-2 py-1.5" : "px-3 py-2.5",
        )}
      >
        <span
          className={cn(
            "flex items-center gap-1.5 truncate font-medium text-white drop-shadow",
            compact ? "text-xs" : "text-sm",
          )}
        >
          {micMuted && (
            <MicOff
              className={cn(
                "shrink-0 text-blush-300",
                compact ? "h-3 w-3" : "h-3.5 w-3.5",
              )}
            />
          )}
          <span className="truncate">
            {isLocal ? "You" : name}
          </span>
        </span>
        {!compact && (
          <ConnectionQualityIndicator
            participant={participant}
            className="shrink-0 opacity-80"
          />
        )}
      </div>
    </motion.div>
  );
}

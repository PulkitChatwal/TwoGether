"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { ImageIcon, Loader2, MonitorUp, UserPlus, Users } from "lucide-react";
import {
  VideoTrack,
  useConnectionState,
  useParticipants,
  useTracks,
} from "@livekit/components-react";
import type { TrackReference } from "@livekit/components-react";
import { ConnectionState, Track } from "livekit-client";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { VideoTile } from "./VideoTile";
import { SelfPip } from "./SelfPip";
import { ControlBar } from "./ControlBar";
import { InviteDialog } from "./InviteDialog";
import { FullScreenEffects } from "./reactions/FullScreenEffects";
import { GamePanel } from "./games/GamePanel";
import { FlashOverlay } from "./screenshot/FlashOverlay";
import { ConsentModal } from "./screenshot/ConsentModal";
import { useScreenshot } from "./screenshot/ScreenshotContext";
import type { SelfInfo } from "./RoomClient";

/** Tailwind grid columns tuned per participant count (2–6). */
function gridCols(n: number): string {
  if (n <= 1) return "grid-cols-1";
  if (n === 2) return "grid-cols-1 sm:grid-cols-2";
  if (n <= 4) return "grid-cols-2";
  return "grid-cols-2 lg:grid-cols-3";
}

export function CallStage({
  roomName,
  slug,
  self,
  initialConsent,
}: {
  roomName: string;
  slug: string;
  self: SelfInfo;
  initialConsent: boolean;
}) {
  const participants = useParticipants();
  const connectionState = useConnectionState();
  const { capture } = useScreenshot();
  const [gameOpen, setGameOpen] = useState(false);
  const [consented, setConsented] = useState(initialConsent);
  const [consentOpen, setConsentOpen] = useState(false);

  // Gate the first capture behind one-time consent; after that, straight to it.
  const handleCapture = () => {
    if (consented) void capture();
    else setConsentOpen(true);
  };

  const cameraTracks = useTracks(
    [{ source: Track.Source.Camera, withPlaceholder: true }],
    { onlySubscribed: false },
  );
  const screenTracks = useTracks(
    [{ source: Track.Source.ScreenShare, withPlaceholder: false }],
    { onlySubscribed: false },
  );

  const isSharing = screenTracks.length > 0;

  // Google-Meet-style split: others fill the stage, you're a small self view.
  const selfCameraTrack = cameraTracks.find((t) => t.participant.isLocal);
  const remoteCameraTracks = cameraTracks.filter((t) => !t.participant.isLocal);
  const hasRemotes = remoteCameraTracks.length > 0;
  const showSelfPip = hasRemotes && !isSharing && Boolean(selfCameraTrack);

  const sharer = screenTracks[0]?.participant;
  const sharerName = sharer
    ? sharer.isLocal
      ? "You"
      : sharer.name || sharer.identity
    : "";

  return (
    <div className="relative flex min-h-dvh flex-col">
      <Header roomName={roomName} slug={slug} count={participants.length} />

      <ConnectionBanner state={connectionState} />

      <main className="relative flex min-h-0 flex-1 flex-col px-3 pb-28 pt-2 sm:px-4">
        {!hasRemotes && !isSharing ? (
          // You're alone → lobby (self big + invite).
          <div className="flex flex-1 items-center justify-center">
            <Lobby self={self} slug={slug} cameraTrack={selfCameraTrack} />
          </div>
        ) : isSharing ? (
          // Screen share → big screen + camera filmstrip.
          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-3">
            <div className="relative aspect-video w-full overflow-hidden rounded-3xl bg-black shadow-tile ring-2 ring-blush-500/30">
              <VideoTrack
                trackRef={screenTracks[0] as TrackReference}
                className="h-full w-full object-contain"
              />
              <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-sm font-medium text-white backdrop-blur">
                <MonitorUp className="h-3.5 w-3.5 text-blush-300" />
                {sharerName} is sharing
              </span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {cameraTracks.map((tr) => (
                <div key={trackKey(tr)} className="w-36 shrink-0 sm:w-44">
                  <VideoTile trackRef={tr} isLocal={tr.participant.isLocal} />
                </div>
              ))}
            </div>
          </div>
        ) : remoteCameraTracks.length === 1 ? (
          // 1-on-1 → the other person fills the stage (self is the PiP).
          <div className="flex min-h-0 flex-1 items-stretch justify-center py-1">
            <div className="w-full max-w-6xl">
              <VideoTile trackRef={remoteCameraTracks[0]!} fill />
            </div>
          </div>
        ) : (
          // Group → grid of the others (self is the PiP).
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <motion.div
              layout
              className={cn(
                "grid w-full max-w-6xl gap-3 sm:gap-4",
                gridCols(remoteCameraTracks.length),
              )}
            >
              <AnimatePresence mode="popLayout">
                {remoteCameraTracks.map((tr) => (
                  <VideoTile
                    key={trackKey(tr)}
                    trackRef={tr}
                    isLocal={false}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </main>

      {/* Your own camera as a draggable picture-in-picture (Meet-style). */}
      {showSelfPip && selfCameraTrack && (
        <SelfPip trackRef={selfCameraTrack} />
      )}

      {/* Game side panel (doesn't interrupt the call) */}
      <GamePanel open={gameOpen} onClose={() => setGameOpen(false)} />

      {/* Full-screen celebratory effects (hearts, balloons, hug…) */}
      <FullScreenEffects />

      {/* Synced capture flash + toast, and one-time consent gate */}
      <FlashOverlay />
      <ConsentModal
        slug={slug}
        open={consentOpen}
        onClose={() => setConsentOpen(false)}
        onAgree={() => {
          setConsented(true);
          setConsentOpen(false);
          void capture();
        }}
      />

      {/* Floating controls */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center pb-6">
        <ControlBar
          slug={slug}
          gameOpen={gameOpen}
          onToggleGame={() => setGameOpen((v) => !v)}
          onCapture={handleCapture}
        />
      </div>
    </div>
  );
}

function trackKey(tr: {
  participant: { identity: string };
  source?: string;
  publication?: { trackSid?: string };
}) {
  return tr.publication?.trackSid ?? `${tr.participant.identity}-${tr.source}`;
}

function Header({
  roomName,
  slug,
  count,
}: {
  roomName: string;
  slug: string;
  count: number;
}) {
  return (
    <header className="flex items-center justify-between px-5 py-4">
      <div className="flex items-center gap-3">
        <Logo className="[&_span:last-child]:hidden sm:[&_span:last-child]:inline" />
        <span className="hidden h-4 w-px bg-white/15 sm:block" />
        <h1 className="font-display text-lg font-semibold">{roomName}</h1>
      </div>
      <div className="flex items-center gap-2">
        <Link
          href={`/room/${slug}/memories`}
          className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-muted transition-colors hover:text-foreground"
        >
          <ImageIcon className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Memories</span>
        </Link>
        <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-muted">
          <Users className="h-3.5 w-3.5" />
          {count}
        </span>
      </div>
    </header>
  );
}

function ConnectionBanner({ state }: { state: ConnectionState }) {
  const reconnecting = state === ConnectionState.Reconnecting;
  const connecting = state === ConnectionState.Connecting;
  const show = reconnecting || connecting;
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="pointer-events-none absolute left-1/2 top-16 z-40 -translate-x-1/2"
        >
          <span className="flex items-center gap-2 rounded-full border border-white/10 bg-surface/90 px-4 py-1.5 text-sm text-muted shadow-soft backdrop-blur">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-blush-300" />
            {reconnecting ? "Reconnecting…" : "Connecting…"}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Lobby({
  self,
  slug,
  cameraTrack,
}: {
  self: SelfInfo;
  slug: string;
  cameraTrack:
    | Parameters<typeof VideoTile>[0]["trackRef"]
    | undefined;
}) {
  const [inviteOpen, setInviteOpen] = useState(false);
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-8 md:flex-row md:items-stretch">
      <div className="w-full max-w-md">
        {cameraTrack ? (
          <VideoTile trackRef={cameraTrack} isLocal />
        ) : (
          <div className="aspect-video w-full rounded-3xl bg-surface" />
        )}
      </div>

      <motion.div
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
        className="flex flex-1 flex-col justify-center text-center md:text-left"
      >
        <h2 className="font-display text-3xl font-semibold">
          You&apos;re the first one here
        </h2>
        <p className="mt-3 text-muted">
          It&apos;s just you for now, {self.name.split(" ")[0]}. Send your invite
          link and they&apos;ll pop right in.
        </p>
        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="btn-primary mx-auto mt-6 md:mx-0 md:self-start"
        >
          <UserPlus className="h-4 w-4" />
          Invite someone
        </button>
      </motion.div>

      <InviteDialog
        slug={slug}
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
      />
    </div>
  );
}

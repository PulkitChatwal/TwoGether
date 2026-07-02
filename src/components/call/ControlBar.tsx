"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  PhoneOff,
  UserPlus,
  Gamepad2,
  Heart,
  Smile,
} from "lucide-react";
import {
  useLocalParticipant,
  useRoomContext,
} from "@livekit/components-react";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/components/ui/Tooltip";
import { DeviceMenu } from "./DeviceMenu";
import { InviteDialog } from "./InviteDialog";
import { useScreenshot } from "./screenshot/ScreenshotContext";
import { ReactionPopover } from "./reactions/ReactionPopover";

function ControlButton({
  active,
  danger,
  label,
  onClick,
  children,
  menu,
}: {
  active?: boolean;
  danger?: boolean;
  label: string;
  onClick?: () => void;
  children: React.ReactNode;
  menu?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex items-center">
        <motion.button
          type="button"
          aria-label={label}
          aria-pressed={active}
          onClick={onClick}
          whileTap={{ scale: 0.9 }}
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-colors",
            danger
              ? "bg-blush-600 text-white hover:bg-blush-700"
              : active
                ? "bg-white/10 text-foreground hover:bg-white/15"
                : "bg-blush-500/20 text-blush-300 hover:bg-blush-500/30",
          )}
        >
          {children}
        </motion.button>
        {menu}
      </div>
    </div>
  );
}

export function ControlBar({
  slug,
  gameOpen,
  onToggleGame,
  onCapture,
}: {
  slug: string;
  gameOpen: boolean;
  onToggleGame: () => void;
  onCapture: () => void;
}) {
  const room = useRoomContext();
  const { capturing } = useScreenshot();
  const {
    localParticipant,
    isMicrophoneEnabled,
    isCameraEnabled,
    isScreenShareEnabled,
  } = useLocalParticipant();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [reactOpen, setReactOpen] = useState(false);
  const [shareError, setShareError] = useState<string>();

  async function toggleScreenShare() {
    setShareError(undefined);
    try {
      // Request tab/system audio alongside the screen where supported.
      await localParticipant.setScreenShareEnabled(!isScreenShareEnabled, {
        audio: true,
      });
    } catch {
      // User cancelled the picker, or the browser blocked it — not fatal.
      setShareError("Screen share was cancelled.");
    }
  }

  return (
    <>
      <div className="no-scrollbar pointer-events-auto flex max-w-[calc(100vw-1rem)] items-center gap-1.5 overflow-x-auto rounded-full border border-white/10 bg-surface/80 px-3 py-2.5 shadow-soft backdrop-blur-xl sm:gap-2">
        <ControlButton
          label={isMicrophoneEnabled ? "Mute microphone" : "Unmute microphone"}
          active={isMicrophoneEnabled}
          onClick={() =>
            localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled)
          }
          menu={<DeviceMenu kind="audioinput" label="Microphone" />}
        >
          {isMicrophoneEnabled ? (
            <Mic className="h-5 w-5" />
          ) : (
            <MicOff className="h-5 w-5" />
          )}
        </ControlButton>

        <ControlButton
          label={isCameraEnabled ? "Turn camera off" : "Turn camera on"}
          active={isCameraEnabled}
          onClick={() => localParticipant.setCameraEnabled(!isCameraEnabled)}
          menu={<DeviceMenu kind="videoinput" label="Camera" />}
        >
          {isCameraEnabled ? (
            <Video className="h-5 w-5" />
          ) : (
            <VideoOff className="h-5 w-5" />
          )}
        </ControlButton>

        <Tooltip
          content={
            <>
              <span className="mb-1 block font-medium text-foreground">
                Sharing audio?
              </span>
              A shared <strong>browser tab</strong> carries its audio everywhere.
              Full <strong>system audio</strong> only works on Chrome + Windows.
            </>
          }
        >
          <ControlButton
            label={isScreenShareEnabled ? "Stop sharing" : "Share your screen"}
            active={isScreenShareEnabled}
            onClick={toggleScreenShare}
          >
            <MonitorUp className="h-5 w-5" />
          </ControlButton>
        </Tooltip>

        <ControlButton
          label={reactOpen ? "Close reactions" : "React"}
          active={reactOpen}
          onClick={() => setReactOpen((v) => !v)}
        >
          <Smile className="h-5 w-5" />
        </ControlButton>

        <ControlButton
          label={gameOpen ? "Close game" : "Play a game"}
          active={gameOpen}
          onClick={onToggleGame}
        >
          <Gamepad2 className="h-5 w-5" />
        </ControlButton>

        {/* Couple screenshot — the heart moment */}
        <motion.button
          type="button"
          aria-label="Capture a couple screenshot"
          onClick={onCapture}
          whileTap={{ scale: 0.88 }}
          animate={
            capturing
              ? { scale: [1, 1.2, 1] }
              : { scale: [1, 1.08, 1] }
          }
          transition={
            capturing
              ? { duration: 0.4 }
              : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
          }
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-blush-500 to-blush-600 text-white shadow-glow"
        >
          <Heart className="h-5 w-5 fill-white" />
        </motion.button>

        <div className="mx-1 h-8 w-px shrink-0 bg-white/10" />

        <ControlButton
          label="Invite someone"
          onClick={() => setInviteOpen(true)}
        >
          <UserPlus className="h-5 w-5" />
        </ControlButton>

        <ControlButton
          label="Leave call"
          danger
          onClick={() => room.disconnect()}
        >
          <PhoneOff className="h-5 w-5" />
        </ControlButton>
      </div>

      {shareError && (
        <p className="mt-2 text-center text-xs text-muted">{shareError}</p>
      )}

      <InviteDialog
        slug={slug}
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
      />

      <ReactionPopover open={reactOpen} onClose={() => setReactOpen(false)} />
    </>
  );
}

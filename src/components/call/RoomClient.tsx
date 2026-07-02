"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LiveKitRoom, RoomAudioRenderer } from "@livekit/components-react";
import { motion } from "framer-motion";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { CallStage } from "./CallStage";
import { ReactionsProvider } from "./reactions/ReactionsContext";
import { GameProvider } from "./games/GameContext";
import { ScreenshotProvider } from "./screenshot/ScreenshotContext";

export type SelfInfo = { id: string; name: string };

type Connection = { token: string; serverUrl: string };
type Status = "loading" | "error" | "ready";

export function RoomClient({
  slug,
  roomName,
  livekitConfigured,
  screenshotConsent,
  self,
}: {
  slug: string;
  roomName: string;
  livekitConfigured: boolean;
  screenshotConsent: boolean;
  self: SelfInfo;
}) {
  const router = useRouter();
  const [conn, setConn] = useState<Connection | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!livekitConfigured) {
      setStatus("error");
      setError(
        "The media server isn't configured yet. Add your LiveKit keys to .env.local.",
      );
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/livekit/token", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ room: slug }),
        });
        if (!res.ok) {
          const { error: msg } = await res.json().catch(() => ({}));
          if (!cancelled) {
            setError(msg ?? "Couldn't get you into the room.");
            setStatus("error");
          }
          return;
        }
        const data = (await res.json()) as Connection;
        if (!cancelled) {
          setConn(data);
          setStatus("ready");
        }
      } catch {
        if (!cancelled) {
          setError("Network hiccup — check your connection and try again.");
          setStatus("error");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug, livekitConfigured]);

  if (status === "loading") return <ConnectingScreen roomName={roomName} />;
  if (status === "error" || !conn)
    return <ErrorScreen roomName={roomName} message={error} />;

  return (
    <LiveKitRoom
      token={conn.token}
      serverUrl={conn.serverUrl}
      connect
      audio
      video
      onDisconnected={() => router.push("/")}
      className="min-h-dvh bg-bg"
    >
      <ReactionsProvider>
        <GameProvider>
          <ScreenshotProvider slug={slug}>
            <CallStage
              roomName={roomName}
              slug={slug}
              self={self}
              initialConsent={screenshotConsent}
            />
          </ScreenshotProvider>
        </GameProvider>
      </ReactionsProvider>
      {/* Renders remote audio for all participants. */}
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}

function CallShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <Link href="/" className="mb-10">
        <Logo />
      </Link>
      {children}
    </main>
  );
}

function ConnectingScreen({ roomName }: { roomName: string }) {
  return (
    <CallShell>
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="glass w-full rounded-3xl p-10 shadow-soft"
      >
        <Loader2 className="mx-auto mb-4 h-7 w-7 animate-spin text-blush-300" />
        <h1 className="font-display text-xl font-semibold">
          Opening {roomName}…
        </h1>
        <p className="mt-2 text-sm text-muted">Getting your camera ready.</p>
      </motion.div>
    </CallShell>
  );
}

function ErrorScreen({
  roomName,
  message,
}: {
  roomName: string;
  message?: string;
}) {
  return (
    <CallShell>
      <div className="glass w-full rounded-3xl p-10 shadow-soft">
        <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blush-500/15 text-blush-300">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h1 className="font-display text-xl font-semibold">
          Couldn&apos;t open {roomName}
        </h1>
        <p className="mx-auto mt-2 max-w-xs text-sm text-muted">
          {message ?? "Something went wrong."}
        </p>
        <Link href="/" className="btn-ghost mt-8 text-sm">
          ← Back home
        </Link>
      </div>
    </CallShell>
  );
}

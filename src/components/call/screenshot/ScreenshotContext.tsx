"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { useTracks } from "@livekit/components-react";
import { Track } from "livekit-client";
import { useTypedChannel } from "@/hooks/useTypedChannel";
import { TOPIC } from "@/lib/realtime/topics";
import {
  compositeScreenshot,
  type CompositeTile,
} from "@/lib/screenshot/composite";

type Msg = { kind: "flash" };

type ScreenshotCtx = {
  flashing: boolean;
  capturing: boolean;
  toast: string | null;
  /** Broadcast a synced flash, composite all feeds, download + save to gallery. */
  capture: () => Promise<void>;
};

const Ctx = createContext<ScreenshotCtx | null>(null);

export function ScreenshotProvider({
  slug,
  children,
}: {
  slug: string;
  children: React.ReactNode;
}) {
  const [flashing, setFlashing] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const busy = useRef(false);

  const cameraTracks = useTracks(
    [{ source: Track.Source.Camera, withPlaceholder: true }],
    { onlySubscribed: false },
  );

  const doFlash = useCallback(() => {
    setFlashing(true);
    setTimeout(() => setFlashing(false), 450);
  }, []);

  const publish = useTypedChannel<Msg>(TOPIC.SCREENSHOT, (msg) => {
    if (msg.kind === "flash") doFlash();
  });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  }, []);

  const capture = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setCapturing(true);

    // Everyone flashes at the moment of capture.
    publish({ kind: "flash" }, { reliable: false });
    doFlash();

    try {
      const tiles: CompositeTile[] = cameraTracks.map((tr) => {
        const el =
          tr.publication?.track?.attachedElements.find(
            (e): e is HTMLVideoElement => e instanceof HTMLVideoElement,
          ) ?? null;
        return {
          el,
          name: tr.participant.isLocal
            ? "You"
            : tr.participant.name || tr.participant.identity,
          mirror: tr.participant.isLocal,
        };
      });

      const blob = await compositeScreenshot(tiles);

      // Always give the user the image locally.
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `twogether-${Date.now()}.png`;
      a.click();
      URL.revokeObjectURL(url);

      // Try to persist to the shared gallery (needs R2).
      const fd = new FormData();
      fd.append("room", slug);
      fd.append("file", blob, "screenshot.png");
      const res = await fetch("/api/screenshots", {
        method: "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      showToast(
        data?.stored
          ? "Saved to your memories 💗"
          : "Saved to your device 💗",
      );
    } catch {
      showToast("Couldn't capture that moment — try again.");
    } finally {
      setCapturing(false);
      busy.current = false;
    }
  }, [cameraTracks, publish, doFlash, showToast, slug]);

  return (
    <Ctx.Provider value={{ flashing, capturing, toast, capture }}>
      {children}
    </Ctx.Provider>
  );
}

export function useScreenshot() {
  const ctx = useContext(Ctx);
  if (!ctx)
    throw new Error("useScreenshot must be used inside <ScreenshotProvider>");
  return ctx;
}

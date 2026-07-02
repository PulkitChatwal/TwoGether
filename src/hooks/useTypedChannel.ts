"use client";

import { useCallback } from "react";
import { useDataChannel } from "@livekit/components-react";

/**
 * Typed wrapper over LiveKit's data channel for a single topic. Handles
 * JSON encode/decode so features exchange plain objects. Generic + reusable
 * across reactions, the synced screenshot, and the game.
 *
 * @param topic     one of TOPIC.*
 * @param onMessage called with the decoded message + sender identity
 * @returns publish(data, { reliable }) — reliable defaults to true; pass
 *          `false` for high-frequency, loss-tolerant traffic (e.g. reactions).
 */
export function useTypedChannel<TSend, TRecv = TSend>(
  topic: string,
  onMessage?: (msg: TRecv, fromIdentity: string | undefined) => void,
) {
  const { send } = useDataChannel(topic, (payload) => {
    if (!onMessage) return;
    try {
      const decoded = JSON.parse(
        new TextDecoder().decode(payload.payload),
      ) as TRecv;
      onMessage(decoded, payload.from?.identity);
    } catch {
      // Ignore malformed messages rather than crashing the call.
    }
  });

  return useCallback(
    (data: TSend, opts?: { reliable?: boolean }) => {
      const bytes = new TextEncoder().encode(JSON.stringify(data));
      try {
        send(bytes, { reliable: opts?.reliable ?? true });
      } catch (err) {
        // The RTC connection may not be publish-ready yet (still connecting or
        // mid-reconnect) → publishData throws "PC manager is closed". These
        // messages are best-effort (reactions/effects/game moves), so swallow
        // rather than crash the call; local echo still runs at the call site.
        console.warn("Data channel publish skipped:", err);
      }
    },
    [send],
  );
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { useLocalParticipant } from "@livekit/components-react";
import { useTypedChannel } from "@/hooks/useTypedChannel";
import { TOPIC } from "@/lib/realtime/topics";
import {
  EFFECT_LIFETIME_MS,
  type EffectId,
} from "@/lib/realtime/effects";

/** Wire payload for a small tile reaction. */
type ReactionMsg = { emoji: string; nonce: string };
/** Wire payload for a full-screen effect. */
type EffectMsg = { effect: EffectId; nonce: string };

/** A small reaction currently floating over someone's tile. */
export type ActiveReaction = { id: string; emoji: string; sender: string };
/** A full-screen effect currently playing. */
export type ActiveEffect = { id: string; effect: EffectId };

type ReactionsCtx = {
  reactions: ActiveReaction[];
  effects: ActiveEffect[];
  /** Small emoji that floats over the sender's tile. */
  send: (emoji: string) => void;
  /** Big celebratory effect that fills everyone's screen. */
  sendEffect: (effect: EffectId) => void;
};

const Ctx = createContext<ReactionsCtx | null>(null);

const REACTION_LIFETIME_MS = 3000;

export function ReactionsProvider({ children }: { children: React.ReactNode }) {
  const [reactions, setReactions] = useState<ActiveReaction[]>([]);
  const [effects, setEffects] = useState<ActiveEffect[]>([]);
  const { localParticipant } = useLocalParticipant();
  const counter = useRef(0);

  const addReaction = useCallback((emoji: string, sender: string) => {
    const id = `${Date.now()}-${counter.current++}`;
    setReactions((prev) => [...prev, { id, emoji, sender }]);
    setTimeout(() => {
      setReactions((prev) => prev.filter((r) => r.id !== id));
    }, REACTION_LIFETIME_MS);
  }, []);

  const addEffect = useCallback((effect: EffectId) => {
    const id = `${Date.now()}-${counter.current++}`;
    setEffects((prev) => [...prev, { id, effect }]);
    setTimeout(() => {
      setEffects((prev) => prev.filter((e) => e.id !== id));
    }, EFFECT_LIFETIME_MS);
  }, []);

  const publishReaction = useTypedChannel<ReactionMsg>(
    TOPIC.REACTIONS,
    (msg, from) => {
      if (from) addReaction(msg.emoji, from);
    },
  );

  const publishEffect = useTypedChannel<EffectMsg>(TOPIC.EFFECTS, (msg) => {
    addEffect(msg.effect);
  });

  const send = useCallback(
    (emoji: string) => {
      publishReaction(
        { emoji, nonce: Math.random().toString(36).slice(2) },
        { reliable: false },
      );
      addReaction(emoji, localParticipant.identity); // local echo
    },
    [publishReaction, addReaction, localParticipant.identity],
  );

  const sendEffect = useCallback(
    (effect: EffectId) => {
      publishEffect(
        { effect, nonce: Math.random().toString(36).slice(2) },
        { reliable: false },
      );
      addEffect(effect); // local echo
    },
    [publishEffect, addEffect],
  );

  return (
    <Ctx.Provider value={{ reactions, effects, send, sendEffect }}>
      {children}
    </Ctx.Provider>
  );
}

export function useReactions() {
  const ctx = useContext(Ctx);
  if (!ctx) {
    throw new Error("useReactions must be used inside <ReactionsProvider>");
  }
  return ctx;
}

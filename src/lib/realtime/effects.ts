/**
 * Full-screen celebratory effects — the "big" reactions. Distinct from the
 * small emoji that float over a single tile: these fill everyone's screen.
 *
 * Adding a new effect is a one-line entry here; the overlay renders it
 * generically from `style` + `count`.
 */
export type EffectStyle = "rise" | "fall" | "burst";

export type EffectId =
  | "hearts"
  | "balloons"
  | "hug"
  | "confetti"
  | "kiss"
  | "sparkles";

export type EffectDef = {
  id: EffectId;
  label: string;
  emoji: string;
  /** How many particles to spawn. */
  count: number;
  /** Motion pattern across the screen. */
  style: EffectStyle;
};

export const EFFECTS: EffectDef[] = [
  { id: "hearts", label: "Hearts", emoji: "❤️", count: 24, style: "rise" },
  { id: "balloons", label: "Balloons", emoji: "🎈", count: 14, style: "rise" },
  { id: "hug", label: "Hug", emoji: "🤗", count: 16, style: "burst" },
  { id: "confetti", label: "Celebrate", emoji: "🎉", count: 28, style: "fall" },
  { id: "kiss", label: "Kisses", emoji: "😘", count: 20, style: "rise" },
  { id: "sparkles", label: "Sparkle", emoji: "✨", count: 22, style: "burst" },
];

export const EFFECTS_BY_ID: Record<EffectId, EffectDef> = Object.fromEntries(
  EFFECTS.map((e) => [e.id, e]),
) as Record<EffectId, EffectDef>;

/** How long an effect stays on screen (ms) before it's cleared. */
export const EFFECT_LIFETIME_MS = 4200;

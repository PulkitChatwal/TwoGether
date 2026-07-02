/**
 * LiveKit data-channel topics. Each feature gets its own topic so the reaction
 * system, screenshot sync, and game module stay fully decoupled — adding a new
 * realtime feature is just a new topic + message type, no shared bus to edit.
 */
export const TOPIC = {
  REACTIONS: "reactions", // small emoji that float over a tile
  EFFECTS: "effects", // big full-screen celebratory effects
  SCREENSHOT: "screenshot",
  GAME: "game",
} as const;

export type Topic = (typeof TOPIC)[keyof typeof TOPIC];

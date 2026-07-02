import { randomBytes } from "crypto";

// URL-safe, unambiguous alphabet (no 0/O/1/l/I) — nice for links people paste.
const ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";

/** Cryptographically-random id from the safe alphabet. */
function randomId(length: number): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    // Modulo bias is negligible for a 31-char alphabet at this length.
    out += ALPHABET[bytes[i]! % ALPHABET.length];
  }
  return out;
}

/**
 * Room slug used in the URL: /room/<slug>. 10 chars ≈ 31^10 ≈ 8e14 space —
 * unguessable enough that the link itself is a soft secret.
 */
export function generateRoomSlug(): string {
  return randomId(10);
}

/**
 * Invite token embedded in the share link. Longer (24 chars) since it grants
 * membership on redemption — treat it as a real secret.
 */
export function generateInviteToken(): string {
  return randomId(24);
}

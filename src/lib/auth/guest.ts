import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { env } from "@/lib/env";

/**
 * Lightweight, account-free "guest" sessions.
 *
 * A guest joins a room from a valid invite link with just a display name — no
 * email, no DB user. Their session is a short-lived signed JWT in an httpOnly
 * cookie, scoped to one room. It's signed with AUTH_SECRET so it can't be
 * forged: holding it proves "this browser redeemed a valid invite to this room".
 */
export const GUEST_COOKIE = "tg_guest";
const MAX_AGE_SECONDS = 12 * 60 * 60;

export type GuestSession = {
  gid: string; // guest identity (used as the LiveKit participant identity)
  name: string;
  slug: string;
  roomId: string;
};

function key() {
  return new TextEncoder().encode(env.AUTH_SECRET ?? "");
}

export async function createGuestToken(session: GuestSession): Promise<string> {
  return new SignJWT({ ...session })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(key());
}

export async function readGuestSession(): Promise<GuestSession | null> {
  const token = cookies().get(GUEST_COOKIE)?.value;
  if (!token || !env.AUTH_SECRET) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    if (
      typeof payload.gid === "string" &&
      typeof payload.name === "string" &&
      typeof payload.slug === "string" &&
      typeof payload.roomId === "string"
    ) {
      return {
        gid: payload.gid,
        name: payload.name,
        slug: payload.slug,
        roomId: payload.roomId,
      };
    }
    return null;
  } catch {
    return null;
  }
}

/** Set the guest cookie — only valid from a Server Action / Route Handler. */
export function setGuestCookie(token: string) {
  cookies().set(GUEST_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

"use server";

import { AuthError } from "next-auth";
import { z } from "zod";
import { signIn } from "@/auth";

/**
 * Start the Google OAuth flow. `callbackUrl` is where the user lands after
 * signing in (defaults to the rooms dashboard). Only same-site paths allowed.
 */
export async function signInWithGoogle(formData: FormData) {
  const cb = formData.get("callbackUrl");
  const redirectTo =
    typeof cb === "string" && cb.startsWith("/") ? cb : "/rooms";
  await signIn("google", { redirectTo });
}

const schema = z.object({
  email: z.string().trim().toLowerCase().email(),
  // Only allow same-site relative paths — prevents open-redirect abuse.
  callbackUrl: z
    .string()
    .optional()
    .transform((v) => (v && v.startsWith("/") ? v : "/rooms")),
});

export type LoginState = { error?: string };

/**
 * Sends a passwordless magic link. On success, Auth.js throws a redirect to the
 * `verifyRequest` page (/login/verify) — we let that propagate. We only return
 * a state object for validation / send failures.
 */
export async function sendMagicLink(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    callbackUrl: formData.get("callbackUrl") ?? undefined,
  });
  if (!parsed.success) {
    return { error: "Please enter a valid email address." };
  }

  try {
    await signIn("resend", {
      email: parsed.data.email,
      redirectTo: parsed.data.callbackUrl,
    });
  } catch (error) {
    // Redirects are thrown as errors by design — rethrow so Next handles them.
    if (error instanceof AuthError) {
      return {
        error: "We couldn't send your link just now. Please try again.",
      };
    }
    throw error;
  }

  return {};
}

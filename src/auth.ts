import NextAuth, { type NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { authConfig } from "./auth.config";
import { db } from "@/lib/db";
import {
  accounts,
  sessions,
  users,
  verificationTokens,
} from "@/lib/db/schema";
import { sendMagicLinkEmail } from "@/lib/auth/email";
import { env } from "@/lib/env";

/**
 * Full Auth.js instance — Node runtime only (uses the DB adapter + Resend SDK).
 * Import `auth`, `signIn`, `signOut` from here in Server Components / actions /
 * route handlers. Middleware must use src/auth.config.ts instead.
 */
// Google is the primary sign-in (no email needed). Only added when configured
// so the build/dev work without creds. Resend magic-link stays as an optional
// fallback (not surfaced in the UI unless you re-enable it).
const providers: NextAuthConfig["providers"] = [];
if (env.AUTH_GOOGLE_ID && env.AUTH_GOOGLE_SECRET) {
  providers.push(
    Google({
      clientId: env.AUTH_GOOGLE_ID,
      clientSecret: env.AUTH_GOOGLE_SECRET,
    }),
  );
}
providers.push(
  Resend({
    apiKey: env.RESEND_API_KEY ?? "re_missing_key",
    from: env.EMAIL_FROM ?? "TwoGether <onboarding@resend.dev>",
    maxAge: 24 * 60 * 60,
    sendVerificationRequest: sendMagicLinkEmail,
  }),
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  providers,
});

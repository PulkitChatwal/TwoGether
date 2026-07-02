import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe Auth.js config.
 *
 * This half contains NO database adapter, no Node-only providers, and no
 * secrets beyond what the JWT needs — so it can run in the Edge middleware
 * (see middleware.ts) to gate protected routes cheaply. The heavy pieces
 * (Drizzle adapter, Resend provider) live in src/auth.ts.
 */
export const authConfig = {
  // Required behind a proxy (Vercel): lets Auth.js derive the callback host
  // from the forwarded headers so OAuth redirects resolve to the real domain.
  trustHost: true,
  pages: {
    signIn: "/login",
    verifyRequest: "/login/verify",
    error: "/login",
  },
  session: { strategy: "jwt" },
  // Providers are attached in src/auth.ts; middleware only needs `authorized`.
  providers: [],
  callbacks: {
    // Route protection — runs in middleware for every matched request.
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = Boolean(auth?.user);
      // Account-only areas. NOT "/room/*" — those are guarded per-page so that
      // account-free guests with a valid invite cookie can still join a call.
      const protectedPrefixes = ["/rooms", "/settings"];
      const isProtected = protectedPrefixes.some((p) =>
        nextUrl.pathname.startsWith(p),
      );
      // Gate protected routes; everything else (landing, /login, /room) is public.
      return isProtected ? isLoggedIn : true;
    },
    // Persist the user id onto the token so we can expose it on the session.
    jwt({ token, user }) {
      if (user?.id) token.id = user.id;
      return token;
    },
    session({ session, token }) {
      if (token.id && session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;

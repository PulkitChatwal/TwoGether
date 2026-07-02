import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// Edge middleware using the DB-free config — gates protected routes via the
// `authorized` callback in auth.config.ts.
export const { auth: middleware } = NextAuth(authConfig);

export const config = {
  // Run on everything except static assets, images, and the auth API.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};

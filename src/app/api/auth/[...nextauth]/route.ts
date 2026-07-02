import { handlers } from "@/auth";

// Uses the Drizzle adapter + Resend SDK — must run on Node, not Edge.
export const runtime = "nodejs";

export const { GET, POST } = handlers;

"use client";

import { useFormState, useFormStatus } from "react-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { joinAsGuestAction, type GuestJoinState } from "./actions";

const initialState: GuestJoinState = {};

function JoinButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn-primary w-full text-base disabled:opacity-60"
    >
      {pending ? "Joining…" : "Join as guest"}
      {!pending && <ArrowRight className="h-4 w-4" />}
    </button>
  );
}

export function GuestJoinForm({
  token,
  roomName,
}: {
  token: string;
  roomName: string;
}) {
  const [state, formAction] = useFormState(joinAsGuestAction, initialState);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="glass w-full rounded-3xl p-8 text-center shadow-soft"
    >
      <p className="text-sm uppercase tracking-wider text-muted/70">
        You&apos;re invited to
      </p>
      <h1 className="mt-1 font-display text-2xl font-semibold">{roomName}</h1>
      <p className="mx-auto mt-2 max-w-xs text-sm text-muted">
        Sign in, or just pop in your name to join.
      </p>

      {/* Preferred: real account via Google. */}
      <div className="mt-6">
        <GoogleSignInButton callbackUrl={`/join/${token}`} />
      </div>

      {/* Divider */}
      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-white/10" />
        <span className="text-xs uppercase tracking-wider text-muted/60">
          or
        </span>
        <span className="h-px flex-1 bg-white/10" />
      </div>

      {/* Fallback: account-free guest with just a name. */}
      <form action={formAction} className="space-y-3">
        <input type="hidden" name="token" value={token} />
        <label htmlFor="name" className="sr-only">
          Your name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          maxLength={40}
          placeholder="What should we call you?"
          className="w-full rounded-full border border-white/10 bg-white/5 px-5 py-3 text-center text-foreground placeholder:text-muted/60 focus:border-blush-500/50 focus:outline-none focus:ring-2 focus:ring-blush-300/40"
        />

        {state.error && (
          <p className="px-2 text-sm text-blush-300" role="alert">
            {state.error}
          </p>
        )}

        <JoinButton />
      </form>
    </motion.div>
  );
}

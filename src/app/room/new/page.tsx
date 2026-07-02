"use client";

import { useFormState, useFormStatus } from "react-dom";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { createRoomAction, type NewRoomState } from "./actions";

const initialState: NewRoomState = {};

function CreateButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="btn-primary w-full text-base disabled:opacity-60"
    >
      {pending ? "Making your room…" : "Create room"}
      {!pending && <ArrowRight className="h-4 w-4" />}
    </button>
  );
}

export default function NewRoomPage() {
  const [state, formAction] = useFormState(createRoomAction, initialState);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full"
      >
        <Link href="/" className="mb-10 flex justify-center">
          <Logo />
        </Link>

        <div className="glass rounded-3xl p-8 shadow-soft">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blush-500/25 to-plum-500/25 text-blush-300">
              <Heart className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-semibold">
              Name your room
            </h1>
            <p className="mt-2 text-sm text-muted">
              A cozy little space that stays yours. You can invite up to 5 others.
            </p>
          </div>

          <form action={formAction} className="space-y-3">
            <div>
              <label htmlFor="name" className="sr-only">
                Room name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                maxLength={60}
                autoFocus
                placeholder="Me &amp; Sarah's Room"
                className="w-full rounded-full border border-white/10 bg-white/5 px-5 py-3 text-center text-foreground placeholder:text-muted/60 focus:border-blush-500/50 focus:outline-none focus:ring-2 focus:ring-blush-300/40"
              />
            </div>

            {state.error && (
              <p className="px-2 text-center text-sm text-blush-300" role="alert">
                {state.error}
              </p>
            )}

            <CreateButton />
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-muted/70">
          Your room persists — come back and pick up right where you left off.
        </p>
      </motion.div>
    </main>
  );
}

"use client";

import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <Link href="/" className="mb-10">
        <Logo />
      </Link>
      <h1 className="font-display text-3xl font-semibold">
        Something slipped
      </h1>
      <p className="mt-3 text-muted">
        A little hiccup on our end. Let&apos;s try that again.
      </p>
      <div className="mt-8 flex gap-3">
        <button type="button" onClick={reset} className="btn-primary text-sm">
          Try again
        </button>
        <Link href="/" className="btn-ghost text-sm">
          Go home
        </Link>
      </div>
    </main>
  );
}

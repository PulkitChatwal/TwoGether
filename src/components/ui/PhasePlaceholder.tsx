import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

/**
 * Temporary, tasteful placeholder for routes that get built in later phases.
 * Keeps the scaffold navigable without shipping ugly 404s.
 */
export function PhasePlaceholder({
  title,
  body,
  phase,
}: {
  title: string;
  body: string;
  phase: string;
}) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center px-6 text-center">
      <Link href="/" className="mb-10">
        <Logo />
      </Link>
      <span className="mb-4 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-wider text-muted">
        {phase}
      </span>
      <h1 className="font-display text-3xl font-semibold">{title}</h1>
      <p className="mt-3 text-muted">{body}</p>
      <Link href="/" className="btn-ghost mt-8 text-sm">
        ← Back home
      </Link>
    </main>
  );
}

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto min-h-dvh max-w-2xl px-6 py-10">
      <header className="mb-10 flex items-center justify-between">
        <Link href="/">
          <Logo />
        </Link>
        <Link href="/" className="btn-ghost px-4 py-2 text-sm">
          <ArrowLeft className="h-4 w-4" /> Home
        </Link>
      </header>

      <h1 className="font-display text-4xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-muted">Last updated {updated}</p>

      <div className="legal-body mt-8 space-y-6 text-muted [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_a]:text-blush-300 [&_a]:underline [&_strong]:text-foreground">
        {children}
      </div>

      <p className="mt-12 text-xs text-muted/60">
        This is plain-language boilerplate for a free, open-source project — not
        legal advice. Adapt it before any commercial use.
      </p>
    </div>
  );
}

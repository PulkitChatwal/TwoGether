import Link from "next/link";
import { MailCheck } from "lucide-react";
import { Logo } from "@/components/ui/Logo";

export default function VerifyRequestPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <Link href="/" className="mb-10">
        <Logo />
      </Link>

      <div className="glass w-full rounded-3xl p-8 shadow-soft">
        <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blush-500/25 to-plum-500/25 text-blush-300">
          <MailCheck className="h-6 w-6" />
        </div>
        <h1 className="font-display text-2xl font-semibold">Check your inbox</h1>
        <p className="mx-auto mt-2 max-w-xs text-sm text-muted">
          We just sent you a magic link. Tap it and you&apos;ll be right here,
          signed in and ready.
        </p>
        <p className="mt-6 text-xs text-muted/70">
          Didn&apos;t get it? Check spam, or{" "}
          <Link href="/login" className="underline hover:text-foreground">
            try again
          </Link>
          .
        </p>
      </div>
    </main>
  );
}

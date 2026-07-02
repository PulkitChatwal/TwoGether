"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginCard />
    </Suspense>
  );
}

function LoginCard() {
  const callbackUrl = useSearchParams().get("callbackUrl") ?? "";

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
            <h1 className="font-display text-2xl font-semibold">
              Sign in to TwoGether
            </h1>
            <p className="mt-2 text-sm text-muted">
              One tap with Google — no passwords, no waiting on email.
            </p>
          </div>

          <GoogleSignInButton callbackUrl={callbackUrl} />
        </div>

        <p className="mt-6 text-center text-xs text-muted/70">
          By continuing you agree to our{" "}
          <Link href="/terms" className="underline hover:text-foreground">
            Terms
          </Link>{" "}
          &amp;{" "}
          <Link href="/privacy" className="underline hover:text-foreground">
            Privacy Policy
          </Link>
          .
        </p>
      </motion.div>
    </main>
  );
}

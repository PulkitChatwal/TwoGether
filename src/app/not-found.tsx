import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <Link href="/" className="mb-10">
        <Logo />
      </Link>
      <h1 className="font-display text-6xl font-semibold">404</h1>
      <p className="mt-3 text-muted">
        This little room doesn&apos;t exist — or the link has drifted away.
      </p>
      <Link href="/" className="btn-primary mt-8 text-sm">
        Take me home
      </Link>
    </main>
  );
}

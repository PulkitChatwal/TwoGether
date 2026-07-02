import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Hero } from "@/components/landing/Hero";
import { FeatureGrid } from "@/components/landing/FeatureGrid";

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      {/* Ambient glow blobs */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-blush-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute right-0 top-40 h-[400px] w-[400px] rounded-full bg-plum-500/20 blur-[120px]" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Logo />
        <nav className="flex items-center gap-2">
          <Link href="/login" className="btn-ghost px-5 py-2 text-sm">
            Sign in
          </Link>
          <Link href="/room/new" className="btn-primary px-5 py-2 text-sm">
            Create a room
          </Link>
        </nav>
      </header>

      <main className="relative z-10">
        <Hero />
        <FeatureGrid />

        {/* Closing CTA */}
        <section className="mx-auto max-w-3xl px-6 pb-28 text-center">
          <div className="glass rounded-3xl px-8 py-14 shadow-soft">
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">
              Your room is waiting
            </h2>
            <p className="mx-auto mt-3 max-w-md text-muted">
              Make a space, send one link, and be together in seconds.
            </p>
            <Link
              href="/room/new"
              className="btn-primary mt-8 text-base"
            >
              Create your room
            </Link>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-muted sm:flex-row">
          <Logo className="[&_span:last-child]:text-base" />
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-foreground">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              Terms
            </Link>
            <span className="text-muted/60">Made with care, for two.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

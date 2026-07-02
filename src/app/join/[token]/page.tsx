import Link from "next/link";
import { redirect } from "next/navigation";
import { HeartCrack } from "lucide-react";
import { auth } from "@/auth";
import { peekInvite, redeemInvite } from "@/lib/rooms/invites";
import { Logo } from "@/components/ui/Logo";
import { GuestJoinForm } from "./GuestJoinForm";

const REASONS: Record<string, { title: string; body: string }> = {
  not_found: {
    title: "This link isn't valid",
    body: "The invite may have been mistyped. Ask for a fresh one.",
  },
  expired: {
    title: "This invite has expired",
    body: "Invite links last 24 hours. Ask your partner to send a new one.",
  },
  revoked: {
    title: "This invite was turned off",
    body: "The room owner revoked this link. Ask for a new one.",
  },
  used_up: {
    title: "This invite is all used up",
    body: "It reached its limit of uses. Ask for a fresh link.",
  },
  room_full: {
    title: "This room is full",
    body: "Rooms hold up to 6 people, and this one's at capacity.",
  },
};

export default async function JoinPage({
  params,
}: {
  params: { token: string };
}) {
  const session = await auth();

  // Signed-in users join as a persistent member.
  if (session?.user?.id) {
    const result = await redeemInvite(params.token, session.user.id);
    if (result.ok) redirect(`/room/${result.room.slug}`);
    return <InviteError reason={result.reason} />;
  }

  // Not signed in → offer the account-free guest path (or show why it's invalid).
  const peek = await peekInvite(params.token);
  if (!peek.ok) return <InviteError reason={peek.reason} />;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6">
      <Link href="/" className="mb-10">
        <Logo />
      </Link>
      <GuestJoinForm token={params.token} roomName={peek.room.name} />
    </main>
  );
}

function InviteError({ reason }: { reason: string }) {
  const message = REASONS[reason] ?? REASONS.not_found!;
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <Link href="/" className="mb-10">
        <Logo />
      </Link>
      <div className="glass w-full rounded-3xl p-8 shadow-soft">
        <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blush-500/20 to-plum-500/20 text-blush-300">
          <HeartCrack className="h-6 w-6" />
        </div>
        <h1 className="font-display text-2xl font-semibold">{message.title}</h1>
        <p className="mt-2 text-sm text-muted">{message.body}</p>
        <Link href="/" className="btn-ghost mt-8 text-sm">
          ← Back home
        </Link>
      </div>
    </main>
  );
}

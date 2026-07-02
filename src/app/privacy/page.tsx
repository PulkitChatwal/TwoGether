import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy — TwoGether" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="July 2026">
      <p>
        TwoGether is a small, warm space for people who care about each other.
        We collect as little as possible and never sell your data. Here&apos;s
        exactly what happens.
      </p>

      <h2>What we store</h2>
      <p>
        <strong>Your email.</strong> Used only to send magic sign-in links and
        room invites. No passwords are ever stored.
      </p>
      <p>
        <strong>Rooms &amp; membership.</strong> The rooms you create or join,
        their names, and who&apos;s a member — so you can come back to them.
      </p>
      <p>
        <strong>Couple screenshots.</strong> Only images you deliberately
        capture (after both people consent) are saved to your room&apos;s
        memories. Nothing is ever captured automatically.
      </p>

      <h2>What we don&apos;t do</h2>
      <p>
        Your video and audio are streamed peer-to-peer through the media server
        and are <strong>never recorded or stored</strong> by us. Reactions,
        game moves, and the capture signal travel over ephemeral data channels
        and are not logged. We don&apos;t run ad trackers or sell anything.
      </p>

      <h2>Where it lives</h2>
      <p>
        Account and room data are stored in a managed Postgres database.
        Screenshots you save are stored in object storage. Live media is carried
        by a WebRTC media server (LiveKit). Emails are sent via Resend.
      </p>

      <h2>Deleting your data</h2>
      <p>
        You can delete any room you own from your{" "}
        <a href="/rooms">rooms dashboard</a> — that permanently removes the room
        and every memory captured in it, for everyone, and can&apos;t be undone.
        Rooms with no activity for 30 days are cleaned up automatically.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about your data? Reach out to the address that sent your
        sign-in link.
      </p>
    </LegalPage>
  );
}

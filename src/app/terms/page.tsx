import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Terms of Service — TwoGether" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="July 2026">
      <p>
        By using TwoGether, you agree to these plain terms. They exist to keep
        this a kind, safe little space.
      </p>

      <h2>Be good to each other</h2>
      <p>
        Only invite people who want to be there. Only capture a couple
        screenshot when everyone in the room agrees — the app asks for consent
        the first time, and that consent is a promise you make to each other.
      </p>

      <h2>Your account</h2>
      <p>
        You&apos;re responsible for what happens in rooms you own, and for
        keeping your sign-in email secure. Rooms hold between 2 and 6 people.
      </p>

      <h2>Acceptable use</h2>
      <p>
        Don&apos;t use TwoGether to harass, record people without their
        knowledge, share unlawful content, or abuse the service (including
        spamming invite links). We may remove rooms or accounts that do.
      </p>

      <h2>No warranty</h2>
      <p>
        TwoGether is a free, open-source project provided{" "}
        <strong>&ldquo;as is&rdquo;</strong>, without warranties of any kind.
        Calls depend on your network and third-party services and may not always
        be available. We&apos;re not liable for lost data or missed moments.
      </p>

      <h2>Changes</h2>
      <p>
        We may update these terms as the project evolves. Continuing to use
        TwoGether means you accept the current version. See our{" "}
        <a href="/privacy">Privacy Policy</a> for how we handle your data.
      </p>
    </LegalPage>
  );
}

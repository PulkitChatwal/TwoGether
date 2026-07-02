import { Resend } from "resend";
import type { EmailConfig } from "next-auth/providers/email";
import { env } from "@/lib/env";

/**
 * Custom, warmly-branded magic-link email sender for the Auth.js Resend
 * provider. Uses the Resend SDK directly so we control the HTML.
 *
 * Resend free tier: 3,000 emails/month, 100/day — plenty for magic links +
 * invites at couple-app scale. If you ever approach it, batch/queue invites.
 */
export async function sendMagicLinkEmail(params: {
  identifier: string;
  url: string;
  provider: EmailConfig;
}) {
  const { identifier: email, url } = params;

  if (!env.RESEND_API_KEY) {
    // In dev without email configured, log the link so you can still sign in.
    console.warn(
      `\n✉️  [dev] RESEND_API_KEY not set — magic link for ${email}:\n${url}\n`,
    );
    return;
  }

  const resend = new Resend(env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: env.EMAIL_FROM ?? "TwoGether <onboarding@resend.dev>",
    to: email,
    subject: "Your TwoGether sign-in link 💕",
    html: magicLinkHtml(url),
    text: `Sign in to TwoGether:\n${url}\n\nThis link expires in 24 hours. If you didn't request it, you can ignore this email.`,
  });

  if (error) {
    throw new Error(`Failed to send magic-link email: ${error.message}`);
  }
}

function magicLinkHtml(url: string): string {
  // Inline styles only — email clients ignore <style>/external CSS.
  return `
  <div style="background:#1a1222;padding:40px 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <div style="max-width:440px;margin:0 auto;background:#24192f;border-radius:24px;overflow:hidden;border:1px solid #423052;">
      <div style="padding:40px 40px 8px;text-align:center;">
        <div style="font-size:28px;">💕</div>
        <h1 style="color:#f7f0f5;font-size:22px;font-weight:600;margin:16px 0 8px;">
          Welcome back to TwoGether
        </h1>
        <p style="color:#b09eba;font-size:15px;line-height:1.6;margin:0 0 28px;">
          Tap the button below to sign in. No password needed — just you and yours.
        </p>
        <a href="${url}"
          style="display:inline-block;background:linear-gradient(180deg,#ff7a91,#f05c78);color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:14px 32px;border-radius:999px;">
          Sign in to TwoGether
        </a>
        <p style="color:#8a7896;font-size:13px;line-height:1.6;margin:28px 0 0;">
          This link expires in 24 hours and can only be used once.<br/>
          If you didn't request it, you can safely ignore this email.
        </p>
      </div>
      <div style="padding:24px 40px;border-top:1px solid #423052;text-align:center;">
        <p style="color:#8a7896;font-size:12px;margin:0;">
          Made with care, for two.
        </p>
      </div>
    </div>
  </div>`;
}

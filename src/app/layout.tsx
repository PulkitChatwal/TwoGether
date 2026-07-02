import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

// Warm display serif for headings / room names / hero.
const display = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

// Clean, friendly sans for UI chrome.
const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TwoGether — video calls that feel like being together",
  description:
    "A warm, private video space for couples and small groups. Share moments, play, and stay close — wherever you are.",
  applicationName: "TwoGether",
  openGraph: {
    title: "TwoGether",
    description: "Video calls that feel like being together.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#1a1222",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // `dark` by default — video calls live in low light.
    <html lang="en" className={`dark ${display.variable} ${sans.variable}`}>
      <body className="min-h-dvh bg-dusk-gradient">{children}</body>
    </html>
  );
}

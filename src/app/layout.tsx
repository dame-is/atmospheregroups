import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import type { ReactNode } from "react";
import { seenScript } from "@/components/directions/liftoff/seen";
import { Horizon } from "@/components/motion/Horizon";
import { themeScript } from "@/components/site/ThemeToggle";
import { code, flex } from "@/lib/fonts";
import { motionScript } from "@/lib/motion";
import { SHARE_ALT, SHARE_SIZE, SHARE_URL } from "@/lib/share";
import { site } from "@/lib/site";
import "./globals.css";
import "./site.css";

// Fonts are downloaded at build time and served from the site itself. Roboto
// Flex is the site's typeface (src/lib/fonts.ts). Instrument Serif and Geist
// are the first pass's and some of the older directions', kept for reference.
// They aren't preloaded, so pages that don't use them never fetch them.
const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  preload: false,
});
const body = Geist({ subsets: ["latin"], variable: "--font-geist", preload: false });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  // Each page's own address, so a link shared with a query string or from
  // another host's copy still names one page.
  alternates: { canonical: "./" },
  // What a link to the site looks like when it's shared. The picture is drawn
  // from the copy at build time (src/app/share.png), and every page uses it
  // until it has its own.
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en",
    url: "./",
    images: [{ url: SHARE_URL, ...SHARE_SIZE, alt: SHARE_ALT, type: "image/png" }],
  },
  twitter: { card: "summary_large_image" },
  robots: site.indexable ? undefined : { index: false, follow: false },
};

// The paper by day. The theme switch and its script (ThemeToggle.tsx) change
// it for night.
export const viewport: Viewport = {
  themeColor: "#f1eee6",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  // The page scrolls smoothly (globals.css), but going to another page
  // shouldn't: the attribute has Next jump straight to the new page's top, or
  // to the heading a link names, before the horizon opens on it. Links along
  // one page still glide.
  return (
    <html
      lang="en"
      className={`${flex.variable} ${code.variable} ${display.variable} ${body.variable} ${mono.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed script with no user input */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Moving or still, before the first paint too, from the reader's
            choice or their browser's setting (src/lib/motion.ts). */}
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed script with no user input */}
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
        {/* Before the first paint too: whether the landing page's box has burst
            for this browser before (liftoff/seen.ts). Its own tag, since
            themeScript comes from a client module and can only be passed on. */}
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed script with no user input */}
        <script dangerouslySetInnerHTML={{ __html: seenScript }} />
      </head>
      <body>
        {children}
        <Horizon />
      </body>
    </html>
  );
}

import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { DESCRIPTION } from "@/components/landing/copy";
import { seenScript } from "@/components/landing/seen";
import { Horizon } from "@/components/motion/Horizon";
import { NewTabNote } from "@/components/site/NewTab";
import { themeScript } from "@/components/site/ThemeToggle";
import { code, flex } from "@/lib/fonts";
import { SHARED } from "@/lib/meta";
import { motionScript } from "@/lib/motion";
import { pictureOf } from "@/lib/share/cards";
import { site } from "@/lib/site";
import "./globals.css";
import "./site.css";

// Defaults for any page that doesn't set its own through pageMeta. The default title is the
// site's name and site.about, and the description is the landing page's DESCRIPTION.
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} · ${site.about.replace(/\.$/, "")}`,
    template: `%s · ${site.name}`,
  },
  description: DESCRIPTION,
  // The canonical URL is each page's own path, so a link with a query string or from another
  // host's copy still names one page.
  alternates: { canonical: "./" },
  // Link previews. The pictures are drawn from the copy at build time (src/components/share/).
  openGraph: { ...SHARED, url: "./", images: [pictureOf("/")] },
  twitter: { card: "summary_large_image" },
  robots: site.indexable ? undefined : { index: false, follow: false },
};

// The day paper. Matches BAR.light in ThemeToggle.tsx, which swaps in the night color.
export const viewport: Viewport = {
  themeColor: "#f1eee6",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  // globals.css sets smooth scrolling. data-scroll-behavior="smooth" has Next turn it off for
  // route changes, so a new page opens at its top (or the linked heading) before Horizon reveals
  // it. In-page links still scroll smoothly.
  return (
    <html
      lang="en"
      className={`${flex.variable} ${code.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed script with no user input */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Sets data-motion on <html> from the reduced motion setting before first paint. */}
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed script with no user input */}
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
        {/* Marks whether the landing page's box has burst in this browser, before first paint.
            A separate tag, since themeScript comes from a client module and can only be passed
            through as is. */}
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed script with no user input */}
        <script dangerouslySetInnerHTML={{ __html: seenScript }} />
        {/* Names /llms.txt for agents on every page. Each page's own Markdown copy is linked
            from its metadata (pageMeta). */}
        <link rel="describedby" href="/llms.txt" />
      </head>
      <body>
        {children}
        <Horizon />
        <NewTabNote />
        {/* Vercel Web Analytics on Vercel builds only, since only Vercel serves its script
            (docs/hosting.md). */}
        {site.analytics && <Analytics />}
      </body>
    </html>
  );
}

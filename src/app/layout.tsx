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

// Fonts are downloaded at build time and served from the site itself. Roboto
// Flex is the site's typeface, and Roboto Mono its code (src/lib/fonts.ts).

// What every page says about itself unless it says otherwise. Each page of
// the launch does, through pageMeta (src/lib/meta.ts), which gives it a title,
// a description and a share picture of its own. What's here is the landing
// page's, and what's left for a page that names none: the docs, while
// they're off the site.
//
// The title is the site's name and the line under it in the foot, and the
// description is the landing page's first line and the sentence under it
// (DESCRIPTION in its copy.ts), so both follow the page's own words.
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} · ${site.about.replace(/\.$/, "")}`,
    template: `%s · ${site.name}`,
  },
  description: DESCRIPTION,
  // Each page's own address, so a link shared with a query string or from
  // another host's copy still names one page.
  alternates: { canonical: "./" },
  // What a link to the site looks like when it's shared. The pictures are
  // drawn from the copy at build time (src/components/share/).
  openGraph: { ...SHARED, url: "./", images: [pictureOf("/")] },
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
      className={`${flex.variable} ${code.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed script with no user input */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Moving or still, before the first paint too, from the reader's
            browser's setting (src/lib/motion.ts). */}
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed script with no user input */}
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
        {/* Before the first paint too: whether the landing page's box has burst
            for this browser before (liftoff/seen.ts). Its own tag, since
            themeScript comes from a client module and can only be passed on. */}
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed script with no user input */}
        <script dangerouslySetInnerHTML={{ __html: seenScript }} />
        {/* The file that tells an agent what's on the site, as llms.txt
            suggests every page name it (src/lib/llms.ts). Each page's own
            copy in Markdown is named in its metadata (src/lib/meta.ts). */}
        <link rel="describedby" href="/llms.txt" />
      </head>
      <body>
        {children}
        <Horizon />
        <NewTabNote />
        {/* Vercel Web Analytics, on Vercel's builds only, since only Vercel
            serves its script (docs/hosting.md). It counts a view on each
            change of page, links inside the site included. */}
        {site.analytics && <Analytics />}
      </body>
    </html>
  );
}

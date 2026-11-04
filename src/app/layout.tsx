import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle, themeScript } from "@/components/ThemeToggle";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  robots: site.indexable ? undefined : { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed script with no user input */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <header className="site-header">
          <Link href="/" className="site-name">
            {site.name}
          </Link>
          <nav aria-label="Main">
            <Link href="/reference/lexicons/">Reference</Link>
          </nav>
          <ThemeToggle />
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <p>Open Social is a proposal for groups on atproto. This site is a work in progress.</p>
        </footer>
      </body>
    </html>
  );
}

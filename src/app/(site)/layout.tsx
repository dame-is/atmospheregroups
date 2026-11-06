import type { ReactNode } from "react";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";

// The site's own pages: header, content, footer. The design directions
// under /directions/, and the home page while it lists them, use their own
// layout instead.
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <Header />
      <main id="content">{children}</main>
      <Footer />
    </>
  );
}

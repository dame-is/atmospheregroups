import type { CSSProperties, ReactNode } from "react";
import { GridLight } from "@/components/motion/GridLight";
import { site } from "@/lib/site";

// The site's address without its scheme, for the print styles to write
// before the site's own links (prose.module.css).
const host = site.url.replace(/^https?:\/\//, "");

// What every one of the site's own pages sits in: the paper, the grid's
// column rules behind everything, and a way past the head for keyboards.
export function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="site" id="top" style={{ "--site-host": `"${host}"` } as CSSProperties}>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <GridLight />
      {children}
    </div>
  );
}

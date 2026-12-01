import type { CSSProperties, ReactNode } from "react";
import { GridLight } from "@/components/motion/GridLight";
import { site } from "@/lib/site";

// The site's address without its scheme, which the print styles in prose.module.css write before
// the site's own links (as --site-host).
const host = site.url.replace(/^https?:\/\//, "");

// The wrapper for every page outside the landing page: the paper, the grid's rules, and a skip
// link past the head.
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

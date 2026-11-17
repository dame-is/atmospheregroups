import type { ReactNode } from "react";
import { GridLight } from "@/components/motion/GridLight";

// What every one of the site's own pages sits in: the paper, the grid's
// column rules behind everything, and a way past the head for keyboards.
export function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="site" id="top">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <GridLight />
      {children}
    </div>
  );
}

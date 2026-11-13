import type { ReactNode } from "react";

// What every one of the site's own pages sits in: the paper, the grid's
// column rules behind everything, and a way past the head for keyboards.
export function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="site" id="top">
      <a className="skip" href="#content">
        Skip to content
      </a>
      <div className="site-grid" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: twelve fixed columns
          <span key={i} />
        ))}
      </div>
      {children}
    </div>
  );
}

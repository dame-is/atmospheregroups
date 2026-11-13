import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Design directions",
  robots: { index: false, follow: false },
};

// Explorations for the landing page, kept for reference now that Liftoff is
// the landing page at /. Each page brings its own look; the site's header and
// footer stay out of the way. The switcher that was pinned to the bottom of
// each one (DirectionsBar) is hidden: render <DirectionsBar /> after
// {children} to bring it back. The list at /directions/ is the way between
// them for now.
export default function DirectionsLayout({ children }: { children: ReactNode }) {
  return children;
}

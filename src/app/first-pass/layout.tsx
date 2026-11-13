import type { ReactNode } from "react";
import { FirstPassFooter } from "@/components/landing/FirstPassFooter";
import { FirstPassHeader } from "@/components/landing/FirstPassHeader";

// The first pass at a landing page, kept for reference with the floating
// header and dark footer it had. The site's own pages moved on to Liftoff's
// look ((site)/layout.tsx).
export default function FirstPassLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <FirstPassHeader />
      <main id="content">{children}</main>
      <FirstPassFooter />
    </>
  );
}

import type { Metadata } from "next";
import { Redirect } from "@/components/Redirect";
import { PROPOSAL_HREF } from "@/lib/proposal";

// The spec was at /proposal/ until 2026-11-24, when the site started calling
// it the spec. This page, and the two under it, send anyone with an old link
// on to the same page at /spec/ (src/components/Redirect.tsx).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Only shows for a moment, or where a browser blocks the redirect.
export default function Moved() {
  return (
    <main id="content">
      <Redirect to={PROPOSAL_HREF} />
      <p>
        This page has moved to <a href={PROPOSAL_HREF}>{PROPOSAL_HREF}</a>.
      </p>
    </main>
  );
}

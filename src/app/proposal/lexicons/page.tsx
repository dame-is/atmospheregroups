import type { Metadata } from "next";
import { Redirect } from "@/components/Redirect";
import { PROPOSAL_LEXICONS_HREF } from "@/lib/proposal";

// The spec's lexicons were at /proposal/lexicons/ until 2026-11-24
// (src/app/proposal/page.tsx).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function Moved() {
  return (
    <main id="content">
      <Redirect to={PROPOSAL_LEXICONS_HREF} />
      <p>
        This page has moved to <a href={PROPOSAL_LEXICONS_HREF}>{PROPOSAL_LEXICONS_HREF}</a>.
      </p>
    </main>
  );
}

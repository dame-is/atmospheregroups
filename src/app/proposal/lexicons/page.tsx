import type { Metadata } from "next";
import { Redirect } from "@/components/Redirect";
import { PAGES } from "@/content/pages";
import { pageMeta } from "@/lib/meta";
import { PROPOSAL_LEXICONS_HREF } from "@/lib/proposal";

// The spec's lexicons were at /proposal/lexicons/ until 2026-11-24
// (src/app/proposal/page.tsx). A link preview of this page shows theirs.
export const metadata: Metadata = pageMeta({
  title: PAGES.specLexicons.title,
  description: PAGES.specLexicons.description,
  path: PROPOSAL_LEXICONS_HREF,
  moved: true,
});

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

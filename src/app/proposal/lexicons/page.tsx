import type { Metadata } from "next";
import { Redirect } from "@/components/Redirect";
import { PAGES } from "@/content/pages";
import { pageMeta } from "@/lib/meta";
import { PROPOSAL_LEXICONS_HREF } from "@/lib/proposal";

// The old /proposal/lexicons/ address forwards to the spec's lexicons. Link previews of it show
// that page's title and description.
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

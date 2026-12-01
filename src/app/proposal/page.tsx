import type { Metadata } from "next";
import { Redirect } from "@/components/Redirect";
import { PAGES } from "@/content/pages";
import { pageMeta } from "@/lib/meta";
import { PROPOSAL_HREF, specLede } from "@/lib/proposal";

// The old /proposal/ address forwards to the spec; proposal/lexicons/ does the same for its list.
// Link previews read this page rather than follow it, so it carries the spec page's title,
// description and picture (`moved` in src/lib/meta.ts).
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta({
    title: PAGES.spec.title,
    description: (await specLede()) ?? PAGES.spec.description,
    path: PROPOSAL_HREF,
    moved: true,
  });
}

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

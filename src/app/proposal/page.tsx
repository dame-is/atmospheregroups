import type { Metadata } from "next";
import { Redirect } from "@/components/Redirect";
import { PAGES } from "@/content/pages";
import { pageMeta } from "@/lib/meta";
import { PROPOSAL_HREF, specLede } from "@/lib/proposal";

// The spec was at /proposal/ until 2026-11-24, when the site started calling
// it the spec. This page, and the two under it, send anyone with an old link
// on to the same page at /spec/ (src/components/Redirect.tsx). A link
// preview reads this page rather than follow it, so it says what the spec's
// page says and shows its picture (`moved` in src/lib/meta.ts).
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

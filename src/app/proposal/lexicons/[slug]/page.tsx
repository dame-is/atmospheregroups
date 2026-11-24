import type { Metadata } from "next";
import { Redirect } from "@/components/Redirect";
import { draftLexicons, draftSlug, getDraftBySlug, PROPOSAL_LEXICONS_HREF } from "@/lib/proposal";

// Each of the spec's lexicons was at /proposal/lexicons/<name>/ until
// 2026-11-24 (src/app/proposal/page.tsx). One page for each draft, built ahead
// of time, sends an old link on to the draft's page now. Any other name 404s.
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return draftLexicons().map((l) => ({ slug: draftSlug(l) }));
}

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function Moved({ params }: Props) {
  const to = getDraftBySlug((await params).slug)?.href ?? PROPOSAL_LEXICONS_HREF;
  return (
    <main id="content">
      <Redirect to={to} />
      <p>
        This page has moved to <a href={to}>{to}</a>.
      </p>
    </main>
  );
}

import type { Metadata } from "next";
import { Redirect } from "@/components/Redirect";
import { describe } from "@/lib/lexicons";
import { pageMeta } from "@/lib/meta";
import { draftLexicons, draftSlug, getDraftBySlug, PROPOSAL_LEXICONS_HREF } from "@/lib/proposal";

// Each of the spec's lexicons was at /proposal/lexicons/<name>/ until
// 2026-11-24 (src/app/proposal/page.tsx). One page for each draft, built ahead
// of time, sends an old link on to the draft's page now. Any other name 404s.
type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return draftLexicons().map((l) => ({ slug: draftSlug(l) }));
}

// A link preview of an old address shows the lexicon's page as it is now.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lexicon = getDraftBySlug((await params).slug);
  if (!lexicon) return { robots: { index: false, follow: false } };
  return pageMeta({
    title: lexicon.id,
    description: describe(lexicon),
    path: lexicon.href,
    moved: true,
  });
}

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

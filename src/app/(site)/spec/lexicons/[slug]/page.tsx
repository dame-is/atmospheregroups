import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LexiconDoc } from "@/components/LexiconDoc";
import { ProposalFrame } from "@/components/proposal/ProposalFrame";
import { describe } from "@/lib/lexicons";
import { pageMeta } from "@/lib/meta";
import { draftLexicons, draftSlug, getDraftBySlug, mentionsOf } from "@/lib/proposal";

type Props = { params: Promise<{ slug: string }> };

// One page per draft in proposal/lexicons/, built ahead of time, in the
// spec's frame. Any other name 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  return draftLexicons().map((l) => ({ slug: draftSlug(l) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lexicon = getDraftBySlug((await params).slug);
  if (!lexicon) return {};
  return pageMeta({ title: lexicon.id, description: describe(lexicon), path: lexicon.href });
}

export default async function DraftPage({ params }: Props) {
  const lexicon = getDraftBySlug((await params).slug);
  if (!lexicon) notFound();
  return (
    <ProposalFrame href={lexicon.href}>
      <LexiconDoc lexicon={lexicon} mentions={await mentionsOf(lexicon)} />
    </ProposalFrame>
  );
}

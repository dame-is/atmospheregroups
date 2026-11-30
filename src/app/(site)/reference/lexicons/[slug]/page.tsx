import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LexiconDoc, UsedByCard } from "@/components/LexiconDoc";
import { ProposalFrame } from "@/components/proposal/ProposalFrame";
import { PROJECTS } from "@/content/projects";
import { allLexicons, describe, getLexiconBySlug, slugOf } from "@/lib/lexicons";
import { pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ slug: string }> };

// One page per schema in lexicons/, built ahead of time. Any other name 404s.
// Each sits in the spec's frame (ProposalFrame.tsx), with a card down the right
// when a project in the directory uses the schema.
export const dynamicParams = false;

export function generateStaticParams() {
  const all = allLexicons();
  // A project's use of a schema shows on that schema's page, so it has to
  // name one that's here. Caught at build time rather than shown nowhere.
  const published = new Set(all.map((l) => l.id));
  for (const p of PROJECTS) {
    for (const u of p.uses ?? []) {
      if (!published.has(u.nsid)) {
        throw new Error(
          `${p.name} uses ${u.nsid}, which isn't in lexicons/ (src/content/projects.ts)`,
        );
      }
    }
  }
  return all.map((l) => ({ slug: slugOf(l) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lexicon = getLexiconBySlug((await params).slug);
  if (!lexicon) return {};
  return pageMeta({ title: lexicon.id, description: describe(lexicon), path: lexicon.href });
}

export default async function LexiconPage({ params }: Props) {
  const lexicon = getLexiconBySlug((await params).slug);
  if (!lexicon) notFound();
  return (
    <ProposalFrame href={lexicon.href} rail={<UsedByCard lexicon={lexicon} />} published>
      <LexiconDoc lexicon={lexicon} />
    </ProposalFrame>
  );
}

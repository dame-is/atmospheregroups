import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LexiconDoc, UsedByCard } from "@/components/LexiconDoc";
import { ProposalFrame } from "@/components/proposal/ProposalFrame";
import { PROJECTS } from "@/content/projects";
import { allLexicons, describe, getLexiconBySlug, slugOf } from "@/lib/lexicons";
import { pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ slug: string }> };

// One page per schema in lexicons/, in the spec's frame. Any other slug 404s. The rail card lists
// the directory's projects that use the schema.
export const dynamicParams = false;

export function generateStaticParams() {
  const all = allLexicons();
  // A project's `uses` show on the schema's page, so each must name a schema in lexicons/. Fail
  // the build rather than drop it silently.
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

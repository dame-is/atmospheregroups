import type { Metadata } from "next";
import Link from "next/link";
import { DocTitle } from "@/components/docs/DocTitle";
import prose from "@/components/docs/prose.module.css";
import { HoverPrefetchLink } from "@/components/HoverPrefetchLink";
import { Breath } from "@/components/motion/Breath";
import { Nsid } from "@/components/Nsid";
import { ProposalFrame } from "@/components/proposal/ProposalFrame";
import { out } from "@/components/site/NewTab";
import { PAGES } from "@/content/pages";
import { pageMeta } from "@/lib/meta";
import { PUBLISHED_HREF } from "@/lib/nav";
import { draftGroups, onTangled, PROPOSAL_HREF, PROPOSAL_LEXICONS_HREF } from "@/lib/proposal";

export const metadata: Metadata = pageMeta({
  title: PAGES.specLexicons.title,
  description: PAGES.specLexicons.description,
  path: PAGES.specLexicons.href,
});

// The spec's lexicons by kind, in the order its tables give them
// (draftGroups in src/lib/proposal.ts). The words are a draft for Dame.
export default async function ProposalLexicons() {
  const groups = await draftGroups();
  return (
    <ProposalFrame href={PROPOSAL_LEXICONS_HREF}>
      <DocTitle>
        <Breath>{PAGES.specLexicons.title}</Breath>
      </DocTitle>
      <p>
        Every schema <Link href={PROPOSAL_HREF}>the spec</Link> defines, one page each, from the
        files in <a {...out(onTangled("lexicons/"))}>its repository</a>.
      </p>
      <p>
        They're published on the network under the same names, and the reference host publishes its
        own versions of most of them. Both are under{" "}
        <Link href={PUBLISHED_HREF}>Published lexicons</Link>, and each page here links to its
        counterparts.
      </p>

      {groups.map((g) => (
        <section key={g.title} aria-labelledby={slug(g.title)}>
          <h2 id={slug(g.title)}>{g.title}</h2>
          <div className={prose.table}>
            <table className={prose.names}>
              <thead>
                <tr>
                  <th>Lexicon</th>
                  <th>What it is</th>
                </tr>
              </thead>
              <tbody>
                {g.lexicons.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <HoverPrefetchLink href={l.href}>
                        <Nsid id={l.id} />
                      </HoverPrefetchLink>
                    </td>
                    <td>{l.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </ProposalFrame>
  );
}

function slug(title: string): string {
  return title.toLowerCase().replaceAll(" ", "-");
}

import type { Metadata } from "next";
import Link from "next/link";
import { DocTitle } from "@/components/docs/DocTitle";
import prose from "@/components/docs/prose.module.css";
import { Breath } from "@/components/motion/Breath";
import { Nsid } from "@/components/Nsid";
import { ProposalFrame } from "@/components/proposal/ProposalFrame";
import { draftGroups, onTangled, PROPOSAL_HREF, PROPOSAL_LEXICONS_HREF } from "@/lib/proposal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "The proposal's lexicons",
  description: `Every schema the proposal for ${site.name} defines, one page each, from its draft files.`,
};

// The proposal's drafts by kind, in the order its tables give them
// (draftGroups in src/lib/proposal.ts).
export default async function ProposalLexicons() {
  const groups = await draftGroups();
  return (
    <ProposalFrame href={PROPOSAL_LEXICONS_HREF}>
      <DocTitle>
        <Breath>The proposal's lexicons</Breath>
      </DocTitle>
      <p>
        Every schema <Link href={PROPOSAL_HREF}>the proposal</Link> defines, one page each, from the
        drafts in <a href={onTangled("lexicons/")}>its repository</a>.
      </p>
      <p>
        The reference host publishes its own versions of most of them, which differ in places. The
        docs list those under <Link href="/reference/lexicons/">Lexicons</Link>, and each page here
        links to the one with the same name.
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
                      <Link href={l.href}>
                        <Nsid id={l.id} />
                      </Link>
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

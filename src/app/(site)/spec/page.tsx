import type { Metadata } from "next";
import Link from "next/link";
import { DocTitle } from "@/components/docs/DocTitle";
import facts from "@/components/lexicon.module.css";
import { Breath } from "@/components/motion/Breath";
import { QuickStart } from "@/components/prompt/QuickStart";
import { ProposalFrame } from "@/components/proposal/ProposalFrame";
import { ProposalText } from "@/components/proposal/ProposalText";
import { agentPrompt } from "@/content/prompts";
import {
  AUTHORS,
  commitUrl,
  draftLexicons,
  PROPOSAL_HREF,
  PROPOSAL_LEXICONS_HREF,
  PROPOSAL_PREFIX,
  proposalDate,
  proposalSource,
} from "@/lib/proposal";
import { STANDARD_PREFIX, site } from "@/lib/site";
import s from "./spec.module.css";

export const metadata: Metadata = {
  title: "The spec",
  description: `The spec for ${site.name} in full: what a group is, how apps and group hosts work with one, and the lexicons they share.`,
};

// The spec, read from the copy of the proposal in proposal/
// (src/lib/proposal.ts). The site calls it the spec, while its own text, on
// tangled, still calls itself a proposal. The title, the proposal's own first
// paragraph as the lede, what this copy is, a small button that copies the
// agent quick start (src/content/prompts.ts) for someone who'd rather read it
// with their AI app, then the rest of its text with its sections numbered.
export default async function ProposalPage() {
  const { repo, commit } = proposalSource();
  const count = draftLexicons().length;
  return (
    <ProposalFrame href={PROPOSAL_HREF} numbered>
      <DocTitle>
        <Breath>The spec</Breath>
      </DocTitle>
      <ProposalText part="lede" />
      <dl className={facts.facts} data-pagefind-ignore>
        <div>
          <dt>Source</dt>
          <dd>
            <a href={repo}>{repo.replace(/^https:\/\//, "")}</a>
          </dd>
        </div>
        <div>
          <dt>This copy</dt>
          <dd>
            Commit <a href={commitUrl()}>{commit.slice(0, 7)}</a>, {proposalDate()}
          </dd>
        </div>
        <div>
          <dt>Commits by</dt>
          <dd>{AUTHORS.join(", ")}</dd>
        </div>
        <div>
          <dt>Lexicons</dt>
          <dd>
            <Link href={PROPOSAL_LEXICONS_HREF}>{count} drafts, a page for each</Link>
          </dd>
        </div>
        <div>
          <dt>Names</dt>
          <dd>
            The spec's text still uses the standard's earlier name, so its lexicons are{" "}
            <code>{PROPOSAL_PREFIX}*</code>. The rest of this site calls them{" "}
            <code>{STANDARD_PREFIX}*</code>.
          </dd>
        </div>
      </dl>
      <div className={s.quick} data-pagefind-ignore>
        <QuickStart prompt={agentPrompt("start").text} />
      </div>
      <ProposalText part="rest" />
    </ProposalFrame>
  );
}

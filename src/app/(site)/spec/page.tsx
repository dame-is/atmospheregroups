import type { Metadata } from "next";
import Link from "next/link";
import { DocTitle } from "@/components/docs/DocTitle";
import facts from "@/components/lexicon.module.css";
import { Breath } from "@/components/motion/Breath";
import { QuickStart } from "@/components/prompt/QuickStart";
import { ProposalFrame } from "@/components/proposal/ProposalFrame";
import { ProposalText } from "@/components/proposal/ProposalText";
import { newTab, out } from "@/components/site/NewTab";
import { agentPrompt } from "@/content/prompts";
import {
  AUTHORS,
  commitUrl,
  draftLexicons,
  onTangled,
  PROPOSAL_HREF,
  PROPOSAL_LEXICONS_HREF,
  PROPOSAL_PREFIX,
  proposalDate,
  proposalSource,
} from "@/lib/proposal";
import { site } from "@/lib/site";
import s from "./spec.module.css";

export const metadata: Metadata = {
  title: "The spec",
  description: `The spec for ${site.name} in full: what a group is, how apps and group hosts work with one, and the lexicons they share.`,
};

// The spec, read from the copy in proposal/ (src/lib/proposal.ts). The
// title, the spec's own first paragraph as the lede, what this copy is, a
// small button that copies the agent quick start (src/content/prompts.ts) for
// someone who'd rather read it with their AI app, then the rest of its text
// with its sections numbered. The facts' words are a draft for Dame.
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
            <a href={repo} {...newTab(repo)}>
              {repo.replace(/^https:\/\//, "")}
            </a>
          </dd>
        </div>
        <div>
          <dt>This copy</dt>
          <dd>
            Commit{" "}
            <a href={commitUrl()} {...newTab(commitUrl())}>
              {commit.slice(0, 7)}
            </a>
            , {proposalDate()}
          </dd>
        </div>
        <div>
          <dt>Commits by</dt>
          <dd>{AUTHORS.join(", ")}</dd>
        </div>
        <div>
          <dt>Lexicons</dt>
          <dd>
            <Link href={PROPOSAL_LEXICONS_HREF}>
              {count} under <code>{PROPOSAL_PREFIX}*</code>, a page for each
            </Link>
          </dd>
        </div>
        <div>
          <dt>License</dt>
          <dd>
            The text <a {...out(onTangled("LICENSE-CC-BY-4.0.txt"))}>CC BY 4.0</a>, the lexicons{" "}
            <a {...out(onTangled("LICENSE-MIT.txt"))}>MIT</a>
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

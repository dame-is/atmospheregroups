import type { Metadata } from "next";
import Link from "next/link";
import { DocTitle } from "@/components/docs/DocTitle";
import facts from "@/components/lexicon.module.css";
import { Breath } from "@/components/motion/Breath";
import { ProposalFrame } from "@/components/proposal/ProposalFrame";
import { ProposalText } from "@/components/proposal/ProposalText";
import { newTab, out } from "@/components/site/NewTab";
import { PAGES } from "@/content/pages";
import { pageMeta } from "@/lib/meta";
import { BUILD_HREF } from "@/lib/nav";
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
  specLede,
} from "@/lib/proposal";

// Its description is its own lede: the spec's first sentence, as written.
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta({
    title: PAGES.spec.title,
    description: (await specLede()) ?? PAGES.spec.description,
    path: PAGES.spec.href,
  });
}

// The spec, read from the copy in proposal/ (src/lib/proposal.ts). The
// title, the spec's own first paragraph as the lede, what this copy is, then
// the rest of its text with its sections numbered. The facts end on the way
// to Start building (src/content/build.ts), for someone who wants to build
// with it, with an AI agent or without. Until 2026-12-01 that was a block in
// signal mustard between the facts and the text, which copied the agent
// prompt; it was the loudest thing on the page but the title, and the page
// is the spec's. The facts' words are a draft for Dame.
export default async function ProposalPage() {
  const { repo, commit } = proposalSource();
  const count = draftLexicons().length;
  return (
    <ProposalFrame href={PROPOSAL_HREF} numbered>
      <DocTitle>
        <Breath>{PAGES.spec.title}</Breath>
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
        <div>
          <dt>Building with it</dt>
          <dd>
            <Link href={BUILD_HREF}>Start building</Link>: what to read first, and a prompt for an
            AI agent
          </dd>
        </div>
      </dl>
      <ProposalText part="rest" />
    </ProposalFrame>
  );
}

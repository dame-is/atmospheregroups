import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { DocTitle } from "@/components/docs/DocTitle";
import prose from "@/components/docs/prose.module.css";
import { HoverPrefetchLink } from "@/components/HoverPrefetchLink";
import { Breath } from "@/components/motion/Breath";
import { Nsid } from "@/components/Nsid";
import { ProposalFrame } from "@/components/proposal/ProposalFrame";
import { PAGES } from "@/content/pages";
import {
  allLexicons,
  isExtension,
  isHost,
  isStandard,
  type Lexicon,
  STANDARD_PREFIX,
} from "@/lib/lexicons";
import { pageMeta } from "@/lib/meta";
import { PUBLISHED_HREF } from "@/lib/nav";
import {
  inProposal,
  PROPOSAL_LEXICONS_HREF,
  proposalSource,
  sameAsPublished,
} from "@/lib/proposal";

export const metadata: Metadata = pageMeta({
  title: PAGES.published.title,
  description: PAGES.published.description,
  path: PAGES.published.href,
});

// The reference sits in the spec's frame, as the last part of its contents
// (ProposalFrame.tsx). It sat in the docs' frame until the docs were taken out
// of the site for the launch (docs/hosting.md).
//
// The standard's schemas sorted by kind, then the reference host's, then its
// extensions, then what they refer to from other namespaces. The words are a
// draft for Dame (2026-11-30).
const KINDS = [
  { title: "Records", kinds: ["record"] },
  { title: "Spaces", kinds: ["space"] },
  { title: "Methods", kinds: ["query", "procedure", "subscription"] },
  { title: "Permission sets", kinds: ["permission-set"] },
  { title: "Shared definitions", kinds: ["defs", "object", "token", "string"] },
];

const kindOrder = (l: Lexicon) => {
  const i = KINDS.findIndex((k) => k.kinds.includes(l.kind));
  return i < 0 ? KINDS.length : i;
};

export default function LexiconsIndex() {
  const all = allLexicons();
  const standard = all.filter(isStandard);
  const host = all
    .filter((l) => isHost(l) && !isExtension(l))
    .sort((a, b) => kindOrder(a) - kindOrder(b) || a.id.localeCompare(b.id));
  const extensions = all.filter(isExtension);
  const others = all.filter((l) => !isStandard(l) && !isHost(l));
  const placed = new Set(KINDS.flatMap((k) => k.kinds));
  const differ = standard.filter((l) => {
    const draft = inProposal(l);
    return !draft || !sameAsPublished(draft, l);
  });
  const commit = proposalSource().commit.slice(0, 7);

  return (
    <ProposalFrame href={PUBLISHED_HREF} published>
      <DocTitle>
        <Breath>{PAGES.published.title}</Breath>
      </DocTitle>
      <p>
        Every schema behind the standard and its reference host, one page each, generated from the
        records they're published as.
      </p>

      <h2 id="the-standard">The standard</h2>
      <p>
        The standard's lexicons, <code>{STANDARD_PREFIX}*</code>, as lex.atgrp.org publishes them.{" "}
        {differ.length === 0 ? (
          <>
            They're the same as <Link href={PROPOSAL_LEXICONS_HREF}>the spec's own</Link> at commit{" "}
            {commit}.
          </>
        ) : (
          <>
            {differ.length} of them differ from{" "}
            <Link href={PROPOSAL_LEXICONS_HREF}>the spec's own</Link> at commit {commit}, and each
            page says so.
          </>
        )}
      </p>
      {KINDS.map((k) => {
        const list = standard.filter((l) => k.kinds.includes(l.kind));
        return list.length ? (
          <Section key={k.title} title={k.title} level={3} lexicons={list} />
        ) : null;
      })}
      {standard.some((l) => !placed.has(l.kind)) && (
        <Section title="Other" level={3} lexicons={standard.filter((l) => !placed.has(l.kind))} />
      )}

      {host.length > 0 && (
        <Section
          title="The reference host"
          lexicons={host}
          intro={
            <>
              The reference host at opensocial.fyi publishes its own schemas as{" "}
              <code>fyi.opensocial.*</code>. They differ from the standard's in places.
            </>
          }
        />
      )}

      {extensions.length > 0 && (
        <Section
          title="Host extensions"
          lexicons={extensions}
          intro="What the reference host serves beyond the spec, which apps need today."
        />
      )}

      {others.length > 0 && (
        <Section
          title="From other namespaces"
          lexicons={others}
          intro="Schemas the ones above refer to, published by atproto and lexicon.community."
        />
      )}
    </ProposalFrame>
  );
}

function Section({
  title,
  lexicons,
  intro,
  level = 2,
}: {
  title: string;
  lexicons: Lexicon[];
  intro?: ReactNode;
  level?: 2 | 3;
}) {
  const id = title.toLowerCase().replaceAll(" ", "-");
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <>
      <Heading id={id}>{title}</Heading>
      {intro && <p>{intro}</p>}
      <table className={prose.names}>
        <thead>
          <tr>
            <th>Lexicon</th>
            <th>What it is</th>
          </tr>
        </thead>
        <tbody>
          {lexicons.map((l) => (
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
    </>
  );
}

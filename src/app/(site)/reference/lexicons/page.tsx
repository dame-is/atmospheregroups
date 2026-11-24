import type { Metadata } from "next";
import Link from "next/link";
import { DocTitle } from "@/components/docs/DocTitle";
import prose from "@/components/docs/prose.module.css";
import { Breath } from "@/components/motion/Breath";
import { Nsid } from "@/components/Nsid";
import { ProposalFrame } from "@/components/proposal/ProposalFrame";
import { allLexicons, isExtension, type Lexicon, STANDARD_PREFIX } from "@/lib/lexicons";
import { PUBLISHED_HREF } from "@/lib/nav";
import { PROPOSAL_LEXICONS_HREF } from "@/lib/proposal";

export const metadata: Metadata = {
  title: "Published lexicons",
  description:
    "Every schema behind Atmosphere Groups, one page each, generated from the published lexicons.",
};

// The reference sits in the spec's frame, as the last part of its contents
// (ProposalFrame.tsx). It sat in the docs' frame until the docs were taken out
// of the site for the launch (docs/hosting.md).
//
// The standard's schemas sorted by kind, then the host's extensions, then
// what they refer to from other namespaces.
const KINDS = [
  { title: "Records", kinds: ["record"] },
  { title: "Spaces", kinds: ["space"] },
  { title: "Methods", kinds: ["query", "procedure", "subscription"] },
  { title: "Permission sets", kinds: ["permission-set"] },
  { title: "Shared definitions", kinds: ["defs", "object", "token", "string"] },
];

export default function LexiconsIndex() {
  const all = allLexicons();
  const standard = all.filter((l) => l.id.startsWith(STANDARD_PREFIX));
  const extensions = all.filter(isExtension);
  const others = all.filter((l) => !l.id.startsWith(STANDARD_PREFIX) && !isExtension(l));
  const placed = new Set(KINDS.flatMap((k) => k.kinds));

  return (
    <ProposalFrame href={PUBLISHED_HREF} published>
      <DocTitle>
        <Breath>Published lexicons</Breath>
      </DocTitle>
      <p>Every schema behind the standard, one page each, generated from the published records.</p>
      <p>
        These pages name the standard's lexicons <code>{STANDARD_PREFIX}*</code>, after this site's
        domain. Nothing is published under that name yet. The reference host publishes the same
        schemas as <code>fyi.opensocial.*</code>, and that's the name to use when you call a real
        host. Each page says where its schema is published.
      </p>
      <p>
        <Link href={PROPOSAL_LEXICONS_HREF}>The spec's own drafts</Link> differ from these in
        places. Which set this reference shows is still being settled.
      </p>

      {KINDS.map((k) => {
        const list = standard.filter((l) => k.kinds.includes(l.kind));
        return list.length ? <Section key={k.title} title={k.title} lexicons={list} /> : null;
      })}
      {standard.some((l) => !placed.has(l.kind)) && (
        <Section title="Other" lexicons={standard.filter((l) => !placed.has(l.kind))} />
      )}

      {extensions.length > 0 && (
        <Section
          title="Host extensions"
          lexicons={extensions}
          intro={
            <>
              What the reference host serves beyond the spec, which apps need today. Not part of the
              standard, so they keep their published names.
            </>
          }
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
}: {
  title: string;
  lexicons: Lexicon[];
  intro?: React.ReactNode;
}) {
  const id = title.toLowerCase().replaceAll(" ", "-");
  return (
    <>
      <h2 id={id}>{title}</h2>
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
                <Link href={l.href}>
                  <Nsid id={l.id} />
                </Link>
              </td>
              <td>{l.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

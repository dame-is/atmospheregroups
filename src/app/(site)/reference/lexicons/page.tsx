import type { Metadata } from "next";
import Link from "next/link";
import { DocsFrame } from "@/components/docs/DocsFrame";
import { DocTitle } from "@/components/docs/DocTitle";
import prose from "@/components/docs/prose.module.css";
import { Breath } from "@/components/motion/Breath";
import { Nsid } from "@/components/Nsid";
import { allLexicons, isExtension, type Lexicon, STANDARD_PREFIX } from "@/lib/lexicons";

export const metadata: Metadata = {
  title: "Lexicons",
  description:
    "Every schema behind Atmospheric Groups, one page each, generated from the published lexicons.",
};

// The reference sits in the docs' frame, as their last section.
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
    <DocsFrame>
      <DocTitle>
        <Breath>Lexicons</Breath>
      </DocTitle>
      <p>Every schema behind the standard, one page each, generated from the published records.</p>
      <p>
        These pages name the standard's lexicons <code>{STANDARD_PREFIX}*</code>, after this site's
        domain. Nothing is published under that name yet. The reference host publishes the same
        schemas as <code>fyi.opensocial.*</code>, and that's the name to use when you call a real
        host. Each page says where its schema is published.
      </p>
      <p>
        <Link href="/proposal/lexicons/">The proposal's own drafts</Link> differ from these in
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
              What the reference host serves beyond the proposal, which apps need today. Not part of
              the standard, so they keep their published names. Why each exists is in{" "}
              <Link href="/docs/reference/extensions/">Host extensions</Link>.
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
    </DocsFrame>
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

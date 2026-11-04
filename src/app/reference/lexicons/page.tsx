import type { Metadata } from "next";
import Link from "next/link";
import { Nsid } from "@/components/Nsid";
import { allLexicons, type Lexicon, PROPOSAL_PREFIX } from "@/lib/lexicons";

export const metadata: Metadata = {
  title: "Lexicons",
  description: "The schemas behind Open Social, generated from the published lexicons.",
};

export default function LexiconsIndex() {
  const all = allLexicons();
  const ours = all.filter((l) => l.id.startsWith(PROPOSAL_PREFIX));
  const others = all.filter((l) => !l.id.startsWith(PROPOSAL_PREFIX));

  return (
    <>
      <h1>Lexicons</h1>
      <p>
        Generated from the schemas pinned in <code>lexicons.json</code>. Open Social names its
        lexicons <code>group.opensocial.*</code>. They are published as{" "}
        <code>fyi.opensocial.*</code> until the opensocial.group domain can publish them.
      </p>
      <p className="muted">
        Scaffold only: this lists a sample, not the full standard. Which schemas belong to the
        standard is still to be confirmed.
      </p>
      <List lexicons={ours} />
      {others.length > 0 && (
        <>
          <h2>Referenced from other namespaces</h2>
          <List lexicons={others} />
        </>
      )}
    </>
  );
}

function List({ lexicons }: { lexicons: Lexicon[] }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Lexicon</th>
            <th>Type</th>
            <th>Description</th>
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
              <td>{l.kind}</td>
              <td>{l.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

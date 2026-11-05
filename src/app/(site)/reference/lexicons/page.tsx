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
        Generated from the schemas pinned in <code>lexicons.json</code>: the ones the reference host
        publishes as <code>fyi.opensocial.*</code>, shown under the <code>group.opensocial.*</code>{" "}
        names the proposal uses.
      </p>
      <p className="muted">
        Draft. This is a sample to test the pipeline. The proposal's own drafts differ from these
        schemas in places, and which set this reference will show is still being decided.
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

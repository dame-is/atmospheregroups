// Renders one lexicon schema as a reference page: each def in turn, with
// tables for fields and parameters. It sits in the docs' frame and takes the
// docs' prose styles; the bits only it has are in lexicon.module.css.
//
// It renders both sets: the schemas on the network, under
// /reference/lexicons/, and the spec's own copies, under /spec/lexicons/
// (src/lib/proposal.ts). Each links its refs within its own set, says where
// it comes from, and points to its counterparts: the spec's copy and the
// published schema of the same NSID, which say whether they match, and the
// reference host's schema of the same short name.

import Link from "next/link";
import type { ReactNode } from "react";
import { Pre } from "@/components/docs/Pre";
import { Picture } from "@/components/projects/Screen";
import { newTab } from "@/components/site/NewTab";
import { projectsUsing, type Use } from "@/content/projects";
import {
  isExtension,
  isHost,
  isStandard,
  type LexDef,
  type Lexicon,
  refHref,
} from "@/lib/lexicons";
import { PUBLISHED_HREF } from "@/lib/nav";
import {
  draftRefHref,
  inProposal,
  onHost,
  PROPOSAL_HREF,
  PROPOSAL_LEXICONS_HREF,
  type ProposalSection,
  publishedAs,
  sameAsPublished,
} from "@/lib/proposal";
import s from "./lexicon.module.css";
import { breakable } from "./Nsid";

const KIND: Record<string, string> = {
  record: "A record",
  space: "A space type",
  query: "A method (query)",
  procedure: "A method (procedure)",
  subscription: "A subscription",
  "permission-set": "A permission set",
  defs: "Shared definitions",
};

export function LexiconDoc({
  lexicon,
  mentions = [],
}: {
  lexicon: Lexicon;
  /** For one of the spec's, the sections of its text that name it. */
  mentions?: ProposalSection[];
}) {
  const { doc } = lexicon;
  const draft = lexicon.set === "proposal";
  const names = Object.keys(doc.defs).sort((a, b) =>
    a === "main" ? -1 : b === "main" ? 1 : a.localeCompare(b),
  );
  const ctx: Ctx = {
    fromId: lexicon.id,
    href: (ref) => (draft ? draftRefHref(ref, lexicon.id) : refHref(ref, lexicon.id)),
  };

  return (
    <>
      <h1 className={s.title}>{breakable(lexicon.id)}</h1>
      <p className={s.desc}>{lexicon.description ?? KIND[lexicon.kind] ?? lexicon.kind}</p>
      {draft ? <DraftFacts lexicon={lexicon} mentions={mentions} /> : <Facts lexicon={lexicon} />}
      {draft ? null : <UsedBy lexicon={lexicon} />}

      {names.map((name) => (
        <Def key={name} name={name} def={doc.defs[name]} ctx={ctx} />
      ))}

      <details data-pagefind-ignore>
        <summary>{draft ? "The schema in the spec" : "The schema as published"}</summary>
        <Pre>
          <code>{JSON.stringify(doc, null, 2)}</code>
        </Pre>
      </details>

      <p className={s.back}>
        {draft ? (
          <Link href={PROPOSAL_LEXICONS_HREF}>All of the spec's lexicons</Link>
        ) : (
          <Link href={PUBLISHED_HREF}>All lexicons</Link>
        )}
      </p>
    </>
  );
}

// What one of the spec's lexicons is, where its file is, where the spec names
// it, whether what's published under its NSID matches it, and the reference
// host's schema of the same name, which may differ.
function DraftFacts({ lexicon, mentions }: { lexicon: Lexicon; mentions: ProposalSection[] }) {
  const published = publishedAs(lexicon);
  const host = onHost(lexicon);
  return (
    <dl className={s.facts} data-pagefind-ignore>
      <div>
        <dt>Kind</dt>
        <dd>{KIND[lexicon.kind] ?? lexicon.kind}</dd>
      </div>
      <div>
        <dt>Part of</dt>
        <dd>
          <Link href={PROPOSAL_HREF}>The spec</Link>
        </dd>
      </div>
      {mentions.length > 0 && (
        <div>
          <dt>Named in</dt>
          <dd>
            <ul className={s.named}>
              {mentions.map((m) => (
                <li key={m.id}>
                  <Link href={`${PROPOSAL_HREF}#${m.id}`}>
                    <span className={s.namedNo}>{m.number}</span>
                    {m.title}
                  </Link>
                </li>
              ))}
            </ul>
          </dd>
        </div>
      )}
      {lexicon.source && (
        <div>
          <dt>File</dt>
          <dd>
            <a href={lexicon.source} {...newTab(lexicon.source)}>
              <code>{breakable(`lexicons/${lexicon.id.replaceAll(".", "/")}.json`)}</code>
            </a>{" "}
            on tangled
          </dd>
        </div>
      )}
      <div>
        <dt>Published</dt>
        <dd>
          {published ? (
            <>
              <Link href={published.href}>On the network</Link>
              {sameAsPublished(lexicon, published)
                ? ", the same as the spec has it."
                : ", where it differs from what the spec has."}
            </>
          ) : (
            "Not on the network yet."
          )}
        </dd>
      </div>
      {host && (
        <div>
          <dt>On the reference host</dt>
          <dd>
            <Link href={host.href}>
              <code>{breakable(host.id)}</code>
            </Link>
            , its schema of the same name. It may differ from this one.
          </dd>
        </div>
      )}
    </dl>
  );
}

// What a published schema is, whose it is, its record, and the spec's own
// copy of it, if the spec has one.
function Facts({ lexicon }: { lexicon: Lexicon }) {
  const draft = inProposal(lexicon);
  const part = isStandard(lexicon)
    ? { href: `${PUBLISHED_HREF}#the-standard`, label: "The standard" }
    : isExtension(lexicon)
      ? { href: `${PUBLISHED_HREF}#host-extensions`, label: "The reference host's extensions" }
      : isHost(lexicon)
        ? { href: `${PUBLISHED_HREF}#the-reference-host`, label: "The reference host" }
        : null;
  return (
    <dl className={s.facts} data-pagefind-ignore>
      <div>
        <dt>Kind</dt>
        <dd>{KIND[lexicon.kind] ?? lexicon.kind}</dd>
      </div>
      {part && (
        <div>
          <dt>Part of</dt>
          <dd>
            <Link href={part.href}>{part.label}</Link>
          </dd>
        </div>
      )}
      {lexicon.resolution && (
        <div>
          <dt>Record</dt>
          <dd>
            <code>{lexicon.resolution.uri}</code>
          </dd>
        </div>
      )}
      {draft && (
        <div>
          <dt>In the spec</dt>
          <dd>
            <Link href={draft.href}>
              <code>{breakable(draft.id)}</code>
            </Link>
            {draft.id !== lexicon.id
              ? ", the spec's lexicon of the same name. It may differ from this one."
              : sameAsPublished(draft, lexicon)
                ? ", the same as published here."
                : ", which differs from what's published here."}
          </dd>
        </div>
      )}
    </dl>
  );
}

const HOW: Record<Use, string> = {
  reads: "Reads it",
  writes: "Writes it",
  calls: "Calls it",
  serves: "Serves it",
};

// What a schema is, in a word, for the card down the right.
const NOUN: Record<string, string> = {
  record: "record",
  space: "space type",
  query: "method",
  procedure: "method",
};

// The projects in the directory that use this schema, and what each does
// with it, from src/content/projects.ts. Only on the pages of schemas some
// project uses.
function UsedBy({ lexicon }: { lexicon: Lexicon }) {
  const uses = projectsUsing(lexicon.id);
  if (uses.length === 0) return null;
  return (
    <section className={s.usedBy} aria-labelledby="used-by">
      <h2 id="used-by">Projects that use this</h2>
      <ul className={s.uses}>
        {uses.map((u) => (
          <li key={u.project.name}>
            <a href={u.project.url} className={s.use} {...newTab(u.project.url)}>
              <span className={s.useText}>
                <span className={s.useName}>{u.project.name}</span>
                <span className={s.useNote}>{u.note}</span>
              </span>
              <span className={s.useHow}>{HOW[u.how]}</span>
              <span className={s.useArrow} aria-hidden="true">
                →
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className={s.useFoot}>
        <Link href="/projects/">All projects</Link>
      </p>
    </section>
  );
}

// The same, as a card down the right under the page's sections: the first
// project's picture and a way to the rest.
export function UsedByCard({ lexicon }: { lexicon: Lexicon }) {
  const uses = projectsUsing(lexicon.id);
  if (uses.length === 0) return null;
  const names = uses.map((u) => u.project.name);
  const list =
    names.length === 1
      ? names[0]
      : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  return (
    <Link href="/projects/" className={s.card}>
      <Picture project={uses[0].project} className={s.cardPicture} />
      <span className={s.cardTitle}>See it working</span>
      <span className={s.cardText}>
        {list} {names.length === 1 ? "uses" : "use"} this {NOUN[lexicon.kind] ?? "schema"}.
      </span>
      <span className={s.cardMore}>All projects</span>
    </Link>
  );
}

function Def({ name, def, ctx }: { name: string; def: LexDef; ctx: Ctx }) {
  const heading = name === "main" ? "main" : `#${name}`;
  return (
    <section id={name}>
      <h2 id={`def-${name}`}>
        <code>{heading}</code> <span className={s.muted}>{def.type}</span>
      </h2>
      {name !== "main" && def.description && <p>{def.description}</p>}

      {def.type === "record" && (
        <>
          <p>
            Record key: <code>{def.key}</code>
          </p>
          <Fields schema={def.record} ctx={ctx} />
        </>
      )}

      {def.type === "object" && <Fields schema={def} ctx={ctx} />}

      {(def.type === "query" || def.type === "procedure" || def.type === "subscription") && (
        <>
          {def.parameters && (
            <>
              <h3>Parameters</h3>
              <Fields schema={def.parameters} ctx={ctx} />
            </>
          )}
          {def.input && <Body title="Input" body={def.input} ctx={ctx} />}
          {def.output && <Body title="Output" body={def.output} ctx={ctx} />}
          {def.message && <Body title="Message" body={def.message} ctx={ctx} />}
          {def.errors?.length > 0 && (
            <>
              <h3>Errors</h3>
              <ul>
                {def.errors.map((e: LexDef) => (
                  <li key={e.name}>
                    <code>{e.name}</code>
                    {e.description && <>: {e.description}</>}
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}

      {def.type === "space" && <Space def={def} ctx={ctx} />}

      {def.type === "permission-set" && <PermissionSet def={def} ctx={ctx} />}

      {![
        "record",
        "object",
        "query",
        "procedure",
        "subscription",
        "space",
        "permission-set",
      ].includes(def.type) && (
        <p>
          <TypeLabel schema={def} ctx={ctx} />
        </p>
      )}
    </section>
  );
}

// The schema a def belongs to, and where a ref from it links: within the
// same set, published or the spec's.
type Ctx = { fromId: string; href: (ref: string) => string | null };

function Body({ title, body, ctx }: { title: string; body: LexDef; ctx: Ctx }) {
  return (
    <>
      <h3>{title}</h3>
      {body.encoding && (
        <p>
          Encoding: <code>{body.encoding}</code>
        </p>
      )}
      {body.description && <p>{body.description}</p>}
      {body.schema?.type === "object" ? (
        <Fields schema={body.schema} ctx={ctx} />
      ) : (
        body.schema && (
          <p>
            <TypeLabel schema={body.schema} ctx={ctx} />
          </p>
        )
      )}
    </>
  );
}

function Fields({ schema, ctx }: { schema: LexDef; ctx: Ctx }) {
  const props: Record<string, LexDef> = schema?.properties ?? {};
  const required = new Set<string>(schema?.required ?? []);
  const entries = Object.entries(props);
  if (entries.length === 0) return <p className={s.muted}>No fields.</p>;
  return (
    <div className={s.scroll}>
      <table>
        <thead>
          <tr>
            <th>Field</th>
            <th>Type</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(([field, prop]) => (
            <tr key={field}>
              <td>
                <code>{field}</code>
                {required.has(field) && <span className={s.muted}> (required)</span>}
              </td>
              <td>
                <TypeLabel schema={prop} ctx={ctx} />
              </td>
              <td>{prop.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Ref({ refName, ctx }: { refName: string; ctx: Ctx }) {
  const href = ctx.href(refName);
  const [nsid, def] = refName.split("#");
  const label = (
    <code>
      {breakable(nsid)}
      {def && (
        <>
          <wbr />#{def}
        </>
      )}
    </code>
  );
  return href ? <Link href={href}>{label}</Link> : label;
}

// prefix labels the constraints when they belong to an array's items, not the field itself.
function TypeLabel({
  schema,
  ctx,
  prefix = "",
}: {
  schema: LexDef;
  ctx: Ctx;
  prefix?: string;
}): ReactNode {
  switch (schema.type) {
    case "ref":
      return <Ref refName={schema.ref} ctx={ctx} />;
    case "union":
      return (
        <>
          union of{" "}
          {schema.refs.map((r: string, i: number) => (
            <span key={r}>
              {i > 0 && ", "}
              <Ref refName={r} ctx={ctx} />
            </span>
          ))}
          {schema.closed && " (closed)"}
        </>
      );
    case "array":
      return (
        <>
          array of <TypeLabel schema={schema.items} ctx={ctx} prefix="each item, " />
          {schema.items?.description && (
            <p className={s.muted}>Each item: {schema.items.description}</p>
          )}
          <Constraints schema={schema} keys={["minLength", "maxLength"]} prefix="array " />
        </>
      );
    default:
      return (
        <>
          <code>{schema.type}</code>
          {schema.format && (
            <>
              {" "}
              (<code>{schema.format}</code>)
            </>
          )}
          <Constraints
            schema={schema}
            prefix={prefix}
            keys={[
              "const",
              "default",
              "enum",
              "knownValues",
              "minimum",
              "maximum",
              "minLength",
              "maxLength",
              "maxGraphemes",
              "accept",
              "maxSize",
            ]}
          />
        </>
      );
  }
}

function Constraints({
  schema,
  keys,
  prefix = "",
}: {
  schema: LexDef;
  keys: string[];
  prefix?: string;
}) {
  const present = keys.filter((k) => schema[k] !== undefined);
  if (present.length === 0) return null;
  return (
    <ul className={s.muted}>
      {present.map((k) => (
        <li key={k}>
          {prefix}
          {k}:{" "}
          {Array.isArray(schema[k]) ? (
            schema[k].map((v: unknown, i: number) => (
              <span key={String(v)}>
                {i > 0 && ", "}
                <code>{String(v)}</code>
              </span>
            ))
          ) : (
            <code>{JSON.stringify(schema[k])}</code>
          )}
        </li>
      ))}
    </ul>
  );
}

// Any keys a renderer above doesn't know about, so nothing in a schema goes unshown.
function OtherKeys({ value, skip }: { value: LexDef; skip: string[] }) {
  const rest = Object.entries(value).filter(([k]) => !skip.includes(k));
  if (rest.length === 0) return null;
  return (
    <ul className={s.muted}>
      {rest.map(([k, v]) => (
        <li key={k}>
          {k}: <code>{typeof v === "string" ? v : JSON.stringify(v)}</code>
        </li>
      ))}
    </ul>
  );
}

function Space({ def, ctx }: { def: LexDef; ctx: Ctx }) {
  return (
    <>
      {def.name && (
        <p>
          Name: <q>{def.name}</q>
        </p>
      )}
      <p>
        Key: <code>{def.key}</code>
      </p>
      {def.collections?.length > 0 && (
        <>
          <h3>Collections</h3>
          <ul>
            {def.collections.map((c: string) => (
              <li key={c}>
                <Ref refName={c} ctx={ctx} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function PermissionSet({ def, ctx }: { def: LexDef; ctx: Ctx }) {
  return (
    <>
      {def.title && (
        <p>
          Shown to people as <q>{def.title}</q>
          {def.detail && <>: {def.detail}</>}.
        </p>
      )}
      <div className={s.scroll}>
        <table>
          <thead>
            <tr>
              <th>Resource</th>
              <th>Scope</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(def.permissions ?? []).map((p: LexDef, i: number) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: permissions have no stable id
              <tr key={i}>
                <td>
                  <code>{p.resource}</code>
                </td>
                <td>
                  {p.spaceType && (
                    <p>
                      Space: <Ref refName={p.spaceType} ctx={ctx} />
                    </p>
                  )}
                  {[p.collection, p.lxm].flat().filter(Boolean).length > 0 && (
                    <ul>
                      {[p.collection, p.lxm]
                        .flat()
                        .filter(Boolean)
                        .map((c: string) => (
                          <li key={c}>
                            <Ref refName={c} ctx={ctx} />
                          </li>
                        ))}
                    </ul>
                  )}
                  <OtherKeys
                    value={p}
                    skip={["type", "resource", "action", "spaceType", "collection", "lxm"]}
                  />
                </td>
                <td>{[p.action].flat().filter(Boolean).join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

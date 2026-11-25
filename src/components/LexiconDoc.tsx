// Renders one lexicon schema as a reference page: each def in turn, with
// tables for fields and parameters. It sits in the docs' frame and takes the
// docs' prose styles; the bits only it has are in lexicon.module.css.
//
// It renders both sets: the schemas on the network, under
// /reference/lexicons/, and the proposal's drafts, under /spec/lexicons/
// (src/lib/proposal.ts). Each links its refs within its own set, says where
// it comes from, and points to the other set's schema of the same name.

import Link from "next/link";
import type { ReactNode } from "react";
import { Pre } from "@/components/docs/Pre";
import { Picture } from "@/components/projects/Screen";
import { projectsUsing, type Use } from "@/content/projects";
import { isExtension, type LexDef, type Lexicon, refHref, STANDARD_PREFIX } from "@/lib/lexicons";
import { PUBLISHED_HREF } from "@/lib/nav";
import {
  draftRefHref,
  inProposal,
  onHost,
  PROPOSAL_HREF,
  PROPOSAL_LEXICONS_HREF,
  type ProposalSection,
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
  /** For a draft, the sections of the proposal that name it. */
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
        <summary>{draft ? "The schema as drafted" : "The schema as published"}</summary>
        <Pre>
          <code>{JSON.stringify(lexicon.published, null, 2)}</code>
        </Pre>
      </details>

      <p className={s.back}>
        {draft ? (
          <Link href={PROPOSAL_LEXICONS_HREF}>All of the spec's lexicons</Link>
        ) : (
          <Link href="/reference/lexicons/">All lexicons</Link>
        )}
      </p>
    </>
  );
}

// What a draft is, where it's drafted, where the proposal names it, and the
// reference host's schema of the same name, which may differ.
function DraftFacts({ lexicon, mentions }: { lexicon: Lexicon; mentions: ProposalSection[] }) {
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
          <Link href={PROPOSAL_HREF}>The spec</Link>, as a draft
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
          <dt>Drafted in</dt>
          <dd>
            <a href={lexicon.source}>
              <code>{breakable(`lexicons/${lexicon.id.replaceAll(".", "/")}.json`)}</code>
            </a>{" "}
            on tangled
          </dd>
        </div>
      )}
      {host && (
        <div>
          <dt>On the reference host</dt>
          <dd>
            <Link href={host.href}>
              <code>{breakable(host.id)}</code>
            </Link>
            , published as <code>{breakable(host.publishedId)}</code>. It may differ from this
            draft.
          </dd>
        </div>
      )}
    </dl>
  );
}

// What it is, where it's from, and whether it's the standard.
function Facts({ lexicon }: { lexicon: Lexicon }) {
  const renamed = lexicon.publishedId !== lexicon.id;
  const draft = inProposal(lexicon);
  return (
    <dl className={s.facts} data-pagefind-ignore>
      <div>
        <dt>Kind</dt>
        <dd>{KIND[lexicon.kind] ?? lexicon.kind}</dd>
      </div>
      {lexicon.id.startsWith(STANDARD_PREFIX) || isExtension(lexicon) ? (
        <div>
          <dt>Part of</dt>
          <dd>
            {isExtension(lexicon) ? (
              <Link href={`${PUBLISHED_HREF}#host-extensions`}>
                The reference host's extensions
              </Link>
            ) : (
              "The standard"
            )}
          </dd>
        </div>
      ) : null}
      {renamed && (
        <div>
          <dt>Published as</dt>
          <dd>
            <code>{breakable(lexicon.publishedId)}</code>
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
            , its draft of the same name. It may differ from this schema.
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
  const uses = projectsUsing(lexicon.publishedId);
  if (uses.length === 0) return null;
  return (
    <section className={s.usedBy} aria-labelledby="used-by">
      <h2 id="used-by">Projects that use this</h2>
      <ul className={s.uses}>
        {uses.map((u) => (
          <li key={u.project.name}>
            <a href={u.project.url} className={s.use}>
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
  const uses = projectsUsing(lexicon.publishedId);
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
// same set, published or drafted.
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

// Renders one lexicon schema as a reference page: each def in turn, with
// tables for fields and parameters. Plain markup; styling comes later.

import Link from "next/link";
import type { ReactNode } from "react";
import { type LexDef, type Lexicon, refHref } from "@/lib/lexicons";
import { breakable, Nsid } from "./Nsid";

export function LexiconDoc({ lexicon }: { lexicon: Lexicon }) {
  const { doc } = lexicon;
  const names = Object.keys(doc.defs).sort((a, b) =>
    a === "main" ? -1 : b === "main" ? 1 : a.localeCompare(b),
  );

  return (
    <article>
      <p className="muted">
        <Link href="/reference/lexicons/">Lexicons</Link> / {lexicon.kind}
      </p>
      <h1>
        <Nsid id={lexicon.id} />
      </h1>
      {lexicon.description && <p>{lexicon.description}</p>}
      <Published lexicon={lexicon} />

      {names.map((name) => (
        <Def key={name} name={name} def={doc.defs[name]} lexicon={lexicon} />
      ))}

      <details>
        <summary>Schema as published</summary>
        <pre>
          <code>{JSON.stringify(lexicon.published, null, 2)}</code>
        </pre>
      </details>
    </article>
  );
}

function Published({ lexicon }: { lexicon: Lexicon }) {
  const renamed = lexicon.publishedId !== lexicon.id;
  if (!lexicon.resolution && !renamed) return null;
  return (
    <p className="muted">
      {renamed && (
        <>
          Published as <code>{lexicon.publishedId}</code> until opensocial.group can publish it.{" "}
        </>
      )}
      {lexicon.resolution && (
        <>
          Record: <code>{lexicon.resolution.uri}</code>
        </>
      )}
    </p>
  );
}

function Def({ name, def, lexicon }: { name: string; def: LexDef; lexicon: Lexicon }) {
  const ctx = { fromId: lexicon.id };
  const heading = name === "main" ? "main" : `#${name}`;
  return (
    <section id={name}>
      <h2>
        <code>{heading}</code> <span className="muted">{def.type}</span>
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

type Ctx = { fromId: string };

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
  if (entries.length === 0) return <p className="muted">No fields.</p>;
  return (
    <div className="table-scroll">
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
                {required.has(field) && <span className="muted"> (required)</span>}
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
  const href = refHref(refName, ctx.fromId);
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
            <p className="muted">Each item: {schema.items.description}</p>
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
    <ul className="muted">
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
    <ul className="muted">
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
      <div className="table-scroll">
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

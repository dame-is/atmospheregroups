#!/usr/bin/env node
// Fetch lexicon schemas from the network into lexicons/ and pin them in
// lexicons.json.
//
//   pnpm lexicons add fyi.opensocial.declaration   add one, plus what it refers to
//   pnpm lexicons add 'fyi.opensocial.*'          add every schema under a prefix
//   pnpm lexicons update                          re-fetch everything in the manifest
//
// lexicons.json uses the same format as `lex install` from @atproto/lex
// (version 1, as atproto.com uses), so the repo can switch to that tool later.
// It isn't used today because the stable @atproto/lex rejects the spaces
// alpha's `space-ref` string format, which the fyi.opensocial schemas use, and the
// alpha build only installs with a long list of pinned alpha packages.
//
// Resolution follows the lexicon spec: the NSID's authority domain has a
// `_lexicon` TXT record naming a DID, the DID document names a PDS, and the PDS
// holds the schema as a com.atproto.lexicon.schema record keyed by NSID.
// A prefix ending in `.*` lists that authority's repo instead.
//
// The CID saved for each schema is the one its PDS reports. This script does
// not recompute it.

import { resolveTxt } from "node:dns/promises";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const MANIFEST = join(ROOT, "lexicons.json");
const LEXICONS = join(ROOT, "lexicons");
const SCHEMA = "com.atproto.lexicon.schema";

async function readManifest() {
  try {
    return JSON.parse(await readFile(MANIFEST, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return { version: 1, lexicons: [], resolutions: {} };
    throw err;
  }
}

function sortKeys(obj) {
  return Object.fromEntries(Object.entries(obj).sort(([a], [b]) => a.localeCompare(b)));
}

// fyi.opensocial.declaration -> opensocial.fyi
function authorityOf(nsidOrPrefix) {
  const segments = nsidOrPrefix.split(".");
  return segments.slice(0, -1).reverse().join(".");
}

const didCache = new Map();
async function didForAuthority(authority) {
  if (didCache.has(authority)) return didCache.get(authority);
  const name = `_lexicon.${authority}`;
  let records;
  try {
    records = await resolveTxt(name);
  } catch (err) {
    // Some sandboxes and CI runners can't do TXT lookups. Ask over HTTPS before giving up.
    records = await resolveTxtOverHttps(name);
    if (records.length === 0) {
      throw new Error(`no _lexicon TXT record for ${authority} (${err.code ?? err.message})`);
    }
  }
  const did = records
    .map((chunks) => chunks.join(""))
    .find((txt) => txt.startsWith("did="))
    ?.slice(4);
  if (!did) throw new Error(`_lexicon.${authority} has no did= value`);
  didCache.set(authority, did);
  return did;
}

async function resolveTxtOverHttps(name) {
  try {
    const q = new URLSearchParams({ name, type: "TXT" });
    const res = await fetch(`https://cloudflare-dns.com/dns-query?${q}`, {
      headers: { accept: "application/dns-json" },
    });
    const body = await res.json();
    return (body.Answer ?? [])
      .filter((a) => a.type === 16)
      .map((a) => [a.data.replace(/^"|"$/g, "").replace(/" "/g, "")]);
  } catch {
    return [];
  }
}

const pdsCache = new Map();
async function pdsForDid(did) {
  if (pdsCache.has(did)) return pdsCache.get(did);
  let url;
  if (did.startsWith("did:plc:")) url = `https://plc.directory/${did}`;
  else if (did.startsWith("did:web:")) url = `https://${did.slice(8)}/.well-known/did.json`;
  else throw new Error(`unsupported DID method: ${did}`);
  const doc = await getJson(url);
  const service = doc.service?.find(
    (s) => s.id === "#atproto_pds" || s.id === `${did}#atproto_pds`,
  );
  if (!service) throw new Error(`${did} has no #atproto_pds service`);
  pdsCache.set(did, service.serviceEndpoint);
  return service.serviceEndpoint;
}

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} from ${url}`);
  return res.json();
}

async function repoFor(nsidOrPrefix) {
  const did = await didForAuthority(authorityOf(nsidOrPrefix));
  return { did, pds: await pdsForDid(did) };
}

async function fetchSchema(nsid) {
  const { did, pds } = await repoFor(nsid);
  const q = new URLSearchParams({ repo: did, collection: SCHEMA, rkey: nsid });
  return getJson(`${pds}/xrpc/com.atproto.repo.getRecord?${q}`);
}

async function listSchemas(prefix) {
  const { did, pds } = await repoFor(`${prefix}.x`);
  const records = [];
  let cursor;
  do {
    const q = new URLSearchParams({ repo: did, collection: SCHEMA, limit: "100" });
    if (cursor) q.set("cursor", cursor);
    const page = await getJson(`${pds}/xrpc/com.atproto.repo.listRecords?${q}`);
    records.push(...page.records);
    cursor = page.cursor;
  } while (cursor);
  return records.filter((r) => r.value?.id?.startsWith(`${prefix}.`));
}

// Every NSID a schema refers to, minus local (#name) refs.
function refsOf(value, out = new Set()) {
  if (Array.isArray(value)) {
    for (const v of value) refsOf(v, out);
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (k === "ref" && typeof v === "string") addRef(v, out);
      else if (k === "refs" && Array.isArray(v)) for (const r of v) addRef(r, out);
      else refsOf(v, out);
    }
  }
  return out;
}

function addRef(ref, out) {
  const nsid = ref.split("#")[0];
  if (nsid) out.add(nsid);
}

async function writeSchema(record, resolutions) {
  const { $type, ...doc } = record.value;
  const path = `${join(LEXICONS, ...doc.id.split("."))}.json`;
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(doc, null, 2)}\n`);
  resolutions[doc.id] = { uri: record.uri, cid: record.cid };
  return doc;
}

async function install(roots, resolutions) {
  const seen = new Set(Object.keys(resolutions));
  const queue = [];
  const failures = [];

  const take = async (record) => {
    seen.add(record.value.id);
    const doc = await writeSchema(record, resolutions);
    console.log(`  ${doc.id}  ${record.cid}`);
    for (const ref of refsOf(doc.defs)) if (!seen.has(ref)) queue.push(ref);
  };

  for (const root of roots) {
    if (root.endsWith(".*")) {
      const records = await listSchemas(root.slice(0, -2));
      if (records.length === 0) failures.push(`${root}: nothing published under this prefix`);
      for (const r of records) await take(r);
    } else {
      queue.push(root);
      seen.delete(root);
    }
  }

  while (queue.length > 0) {
    const nsid = queue.shift();
    if (seen.has(nsid)) continue;
    seen.add(nsid);
    try {
      await take(await fetchSchema(nsid));
    } catch (err) {
      failures.push(`${nsid}: ${err.message}`);
    }
  }
  return failures;
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  const manifest = await readManifest();
  const resolutions = { ...manifest.resolutions };
  let roots;

  if (command === "add" && args.length > 0) {
    roots = args;
    for (const nsid of args) delete resolutions[nsid];
  } else if (command === "update") {
    roots = [...manifest.lexicons, ...Object.keys(resolutions)];
    for (const key of Object.keys(resolutions)) delete resolutions[key];
  } else {
    console.log("usage: pnpm lexicons add <nsid | prefix.*> ... | pnpm lexicons update");
    process.exit(1);
  }

  console.log("Fetching:");
  const failures = await install(roots, resolutions);

  // The manifest lists what was asked for. A prefix is saved as the NSIDs it
  // matched, since `lex install` doesn't read patterns.
  const asked = new Set(manifest.lexicons);
  for (const root of roots) {
    if (root.endsWith(".*")) {
      const prefix = root.slice(0, -1);
      for (const id of Object.keys(resolutions)) if (id.startsWith(prefix)) asked.add(id);
    } else if (command === "add") {
      asked.add(root);
    }
  }

  const next = {
    version: 1,
    lexicons: [...asked].filter((id) => resolutions[id]).sort(),
    resolutions: sortKeys(resolutions),
  };
  await writeFile(MANIFEST, `${JSON.stringify(next, null, 2)}\n`);
  console.log(
    `\nlexicons.json: ${next.lexicons.length} listed, ${Object.keys(next.resolutions).length} pinned`,
  );

  if (failures.length > 0) {
    console.error("\nCould not fetch:");
    for (const f of failures) console.error(`  ${f}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

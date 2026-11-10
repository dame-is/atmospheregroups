# Lexicons

The reference pages under `/reference/lexicons/` are generated from lexicon schemas
fetched from the network and committed to this repo. Builds read the committed files and
never touch the network.

For now the reference is parked with the docs in `src/app/(site)/_not-ready/`, and its
addresses send people to docs.opensocial.fyi (see the README's Status). Everything below
still holds for when it comes back. Until then, a schema added with `pnpm lexicons add`
gets an address that redirects, since the list of addresses reads the same files.

## Names

The proposal names its lexicons `group.opensocial.*`. The opensocial.group domain can't
publish lexicons yet. The schemas on the network today are the reference host's, published
as `fyi.opensocial.*` by the account `lexicons.opensocial.fyi`
(`did:plc:2gqnilpksz2e7faj3bwvo6qc`, on the PDS at `https://opensocial.fyi`).

Files and `lexicons.json` keep the published names. The site shows the proposal's names
by replacing `fyi.opensocial.` with `group.opensocial.` everywhere in a schema, as the old
site did, and each page says where the schema is actually published. The "Schema as
published" block on each page is the file as fetched.

Page URLs use hyphens: `/reference/lexicons/group-opensocial-declaration/`. A dot in the
last part of a URL looks like a file extension to Next's dev server and to some static
servers.

## Which schemas are the standard (open)

The published `fyi.opensocial` schemas and the proposal's own drafts are not the same. The
drafts live in `lexicons/group/opensocial/` of
[the proposal repo on tangled](https://tangled.org/opensocial.group/proposal), already under
`group.opensocial` names, and differ in places. For example, on 2026-11-04 the proposal's
`access` record has `public` and `grants`, where the published one has `readableBy`,
`writableBy` and `credentialScopes`, and the proposal has an `invites` space.

So showing the published set under the proposal's names, as this scaffold does, may present
the host's API as the standard. That needs settling with Chad before the reference is built
out. If the proposal's drafts are the answer, they aren't on the network yet, so the script
would need to read them from the proposal repo instead.

The site's own purpose points one way, though it isn't settled. The site documents the
standard and lives at the base domain of its NSIDs, as standard.site does, and
standard.site's lexicons are published by its own account. Once opensocial.group publishes
the `group.opensocial.*` schemas under a `_lexicon.opensocial.group` record,
`pnpm lexicons add 'group.opensocial.*'` would fetch them directly and the rename in
`src/lib/lexicons.ts` could go.

## Adding and updating

```sh
pnpm lexicons add fyi.opensocial.invite      # one schema, plus anything it refers to
pnpm lexicons add 'fyi.opensocial.*'         # everything published under a prefix
pnpm lexicons update                         # re-fetch everything already pinned
```

Commit `lexicons.json` and `lexicons/` together. Every schema in `lexicons/` gets a page.

`scripts/lexicons.mjs` resolves each NSID the way the lexicon spec describes: a `_lexicon`
TXT record on the authority domain names a DID, the DID document names a PDS, and the PDS
holds the schema as a `com.atproto.lexicon.schema` record. If the system can't do TXT
lookups (some sandboxes can't), it asks Cloudflare's DNS over HTTPS instead. The CID it
pins is the one the PDS reports; the script doesn't recompute it.

## Why not `lex install`

The brief suggested `lex install` from `@atproto/lex`, as atproto.com does.
`lexicons.json` uses the same format (version 1), so switching later should be easy. It
isn't used yet because, as of 2026-11-04:

- The current release, `@atproto/lex` 0.4.4, refuses the Open Social schemas. They use
  the `space-ref` string format from the spaces alpha, and 0.4.4 doesn't know it.
- The spaces alpha build of `@atproto/lex` depends on other alpha packages, and npm
  resolves those to unrelated `0.0.0` releases unless each one is pinned by hand. That's a
  lot to carry for a site that only needs the JSON.

Once a stable `@atproto/lex` accepts `space-ref`, `lex install` can replace the script.

## What's here now

A sample, picked to cover each kind of schema: a record (`declaration`, `membership`,
`role`), a space (`members`), a query (`listInvites`), a procedure (`createInvite`) and a
permission set (`configure`). The rest (`defs`, `access`, and four
`community.lexicon.location.*` schemas) came in because those refer to them.

157 schemas are published under `fyi.opensocial`. The old site showed them in three groups:
records and methods for the standard, host extensions, and the rest (Chad's host product)
left out. Whether that split still holds depends on the question above.

## Found along the way

Checked on 2026-11-04:

- Eight published schemas have NSIDs one level deeper: `fyi.opensocial.actor.*`,
  `.channel.*`, `.conversation.*` and `.embed.*`. Their authority domains
  (`actor.opensocial.fyi` and so on) have no `_lexicon` TXT record, so they can't be
  resolved by NSID. `pnpm lexicons add 'fyi.opensocial.*'` still gets them, because it
  lists the repo instead. Worth raising with Chad.
- `community.lexicon.location.*` resolves from the network, from lexicon.community's
  account. The `community.lexicon.calendar.*` schemas the old events example used
  haven't been checked.

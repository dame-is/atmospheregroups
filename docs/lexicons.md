# Lexicons

The reference pages under `/reference/lexicons/` are generated from lexicon schemas
fetched from the network and committed to this repo. Builds read the committed files and
never touch the network.

## Names

The proposal names its lexicons `group.opensocial.*`. Until the opensocial.group domain
can publish them, they're published as `fyi.opensocial.*` by the account
`lexicons.opensocial.fyi` (`did:plc:2gqnilpksz2e7faj3bwvo6qc`, on the PDS at
`https://opensocial.fyi`).

Files and `lexicons.json` keep the published names. The site shows the proposal's names
by replacing `fyi.opensocial.` with `group.opensocial.` everywhere in a schema, and each
page says where the schema is actually published. The "Schema as published" block on
each page is the file as fetched. When opensocial.group publishes them, fetch them under
the new names and drop the rename in `src/lib/lexicons.ts`.

Page URLs use hyphens: `/reference/lexicons/group-opensocial-declaration/`. A dot in the
last part of a URL looks like a file extension to Next's dev server and to some static
servers.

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
- The spaces alpha build of `@atproto/lex` only installs with a long list of alpha
  packages pinned alongside it. The prototype repo pins about twenty in
  `pnpm-workspace.yaml`. That's a lot to carry for a site that only needs the JSON.

Once a stable `@atproto/lex` accepts `space-ref`, `lex install` can replace the script.

## What's here now

A sample, picked to cover each kind of schema: a record (`declaration`, `membership`,
`role`), a space (`members`), a query (`listInvites`), a procedure (`createInvite`) and a
permission set (`configure`). The rest (`defs`, `access`, and four
`community.lexicon.location.*` schemas) came in because those refer to them.

Which of the 157 published schemas belong to the standard, which are host extensions, and
which belong to Chad's host product is still to be confirmed with Chad. The old site's
split is the starting point (see the content inventory).

## Found along the way

Checked on 2026-11-04:

- The nine `fyi.opensocial` schemas fetched so far match the files in the prototype
  repo's `lexicons/fyi/opensocial/` exactly.
- Eight published schemas have NSIDs one level deeper: `fyi.opensocial.actor.*`,
  `.channel.*`, `.conversation.*` and `.embed.*`. Their authority domains
  (`actor.opensocial.fyi` and so on) have no `_lexicon` TXT record, so they can't be
  resolved by NSID. `pnpm lexicons add 'fyi.opensocial.*'` still gets them, because it
  lists the repo instead. Worth raising with Chad.
- `community.lexicon.location.*` resolves from the network, from lexicon.community's
  account. The `community.lexicon.calendar.*` schemas the old events example used
  haven't been checked.

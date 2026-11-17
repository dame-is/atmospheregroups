# Lexicons

The reference pages under `/reference/lexicons/` are generated from lexicon schemas
fetched from the network and committed to this repo. Builds read the committed files and
never touch the network.

The reference sits in the docs' frame, as their last section
(`src/app/(site)/reference/`). The docs' own reference pages (`/docs/reference/records/`,
`/methods/`, `/extensions/`) are written by hand and link into it. Every schema in
`lexicons/` gets a page, and `/llms-full.txt` carries each one as published.

## Names

The site shows the standard's lexicons as `org.atmosphericgroups.*`, after its own domain,
since 2026-11-17, when the standard was renamed from Open Social. Nothing is published under
that name yet. The proposal's drafts still say `group.opensocial.*`, after the old
opensocial.group domain, which had no lexicons published. The schemas on the network today
are the reference host's, published as `fyi.opensocial.*` by the account
`lexicons.opensocial.fyi` (`did:plc:2gqnilpksz2e7faj3bwvo6qc`, on the PDS at
`https://opensocial.fyi`).

Files and `lexicons.json` keep the published names. The site shows its own names by
replacing `fyi.opensocial.` with `org.atmosphericgroups.` everywhere in a schema
(`STANDARD_PREFIX`, set in `src/lib/site.ts` with the site's name and domain), as the old
site did with the proposal's names, and each page says where the schema is actually
published. The "Schema as published" block on each page is the file as fetched. The docs
link to the lexicon pages by the same names, so changing the prefix means changing those
links too.

Page URLs use hyphens: `/reference/lexicons/org-atmosphericgroups-declaration/`. A dot in the
last part of a URL looks like a file extension to Next's dev server and to some static
servers.

## Which schemas are the standard (open)

The published `fyi.opensocial` schemas and the proposal's own drafts are not the same. The
drafts live in `lexicons/group/opensocial/` of
[the proposal repo on tangled](https://tangled.org/opensocial.group/proposal), already under
`group.opensocial` names, and differ in places. For example, the proposal has an `invites`
space where the published set has `inbox`, and the published `access` record has
`people` and `writableBy` beside the proposal's `public` and `grants`. (On 2026-11-04 the
published `access` had `readableBy` and `credentialScopes` instead; it had moved toward the
proposal by 2026-11-13.) The docs say where the two differ, page by page.

So showing the published set under the standard's names, as this site does, may present
the host's API as the standard. That needs settling with Chad before the reference is built
out. If the proposal's drafts are the answer, they aren't on the network yet, so the script
would need to read them from the proposal repo instead.

The site's own purpose points one way, though it isn't settled. The site documents the
standard and lives at the base domain of its NSIDs, as standard.site does, and
standard.site's lexicons are published by its own account. Once atmosphericgroups.org
publishes the `org.atmosphericgroups.*` schemas under a `_lexicon.atmosphericgroups.org`
record, `pnpm lexicons add 'org.atmosphericgroups.*'` would fetch them directly and the
rename in `src/lib/lexicons.ts` could go.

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

- The current release, `@atproto/lex` 0.4.4, refuses the `fyi.opensocial` schemas. They use
  the `space-ref` string format from the spaces alpha, and 0.4.4 doesn't know it.
- The spaces alpha build of `@atproto/lex` depends on other alpha packages, and npm
  resolves those to unrelated `0.0.0` releases unless each one is pinned by hand. That's a
  lot to carry for a site that only needs the JSON.

Once a stable `@atproto/lex` accepts `space-ref`, `lex install` can replace the script.

## What's here now

The set the old site showed, re-fetched on 2026-11-13: the standard's records, spaces,
methods and permission set (`declaration`, `profile`, `rule`, `labeler`, `permissions`,
`configure`, `space`, `role`, `membership`, `acceptance`, `access`, `label`, `invite`,
the `meta`, `members` and `inbox` spaces, and the 25 methods on `/docs/reference/methods/`),
and the host extensions apps need today (`listGroups`, `getGroupAuth`, `getJoinRequest`,
`provisionGroup`, `basePermissions`). The rest (`defs`, a few `com.atproto.*` schemas and
four `community.lexicon.location.*` ones) came in because those refer to them.

157 schemas are published under `fyi.opensocial`. The old site showed them in three groups:
records and methods for the standard, host extensions, and the rest (Chad's host product)
left out. This site does the same. Whether that split still holds depends on the question
above.

The host extensions keep their published `fyi.opensocial.*` names, on their pages and
wherever another schema refers to them, because they aren't part of the standard.
`HOST_EXTENSIONS` in `src/lib/lexicons.ts` lists them; a schema added to that group goes in
there too.

A schema's page also lists the projects in the directory that use it, with what each does
with it, and a card down the right that points to the projects. Both come from `uses` in
`src/content/projects.ts`, which names schemas by their published `fyi.opensocial.*` names,
the ones a real app calls, and matches them to each page's published name. A page no
project lists shows neither.

Found on 2026-11-13, and worth raising with Chad: `invite` and `getGroupAuth` describe the
inbox as `fyi.opensocial.invites`, though the space is published as `inbox`; and
`updateProfile` and `provisionGroup` list join policies as `profile#open`, `#request` and
`#invite`, where `defs#joinPolicy` has `open`, `approval` and `invite`.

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

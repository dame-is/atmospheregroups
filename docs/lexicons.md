# Lexicons

The reference pages under `/reference/lexicons/` are generated from lexicon schemas fetched
from the network and committed to this repo: the schemas in `lexicons/`, pinned in
`lexicons.json`. Builds read the committed files and never touch the network.

The reference sits in the spec's frame, as the last part of its contents
(`src/app/(site)/reference/`, `src/components/proposal/ProposalFrame.tsx`). The docs' own
reference pages (`/docs/reference/records/`, `/methods/`, `/actions/`, `/extensions/`) are
written by hand and link into it. Every schema in `lexicons/` gets a page, and
`/llms-full.txt` carries each one as published.

The spec's own lexicons are a second set, copied from its repository on tangled into
`proposal/lexicons/` and shown under `/spec/lexicons/` (`docs/proposal.md`). Each schema's
page links to its counterparts in the other set: the one with the same NSID, saying whether
the two are the same, and for the reference host's, the one with the same short name.

## Names

Every schema is shown under the name it's published as. Three sets are published:

- **The standard's**, `org.atgrp.*`, as the spec names them. They're published by the
  account `lex.atgrp.org` (`did:plc:4pt2cnpyvfgn5b7uxwn2shwv`, on the PDS at
  `https://eurosky.social`), which both `_lexicon.atgrp.org` and `_lexicon.mod.atgrp.org`
  point to. On 2026-12-01 all 32 were the same as the spec's at commit `6bb0f3a`.
- **The reference host's**, `fyi.opensocial.*`, published by `lexicons.opensocial.fyi`
  (`did:plc:2gqnilpksz2e7faj3bwvo6qc`, on the PDS at `https://opensocial.fyi`). They come
  from an earlier draft of the spec and differ from `org.atgrp.*` in places, names among
  them: the host's `profile` is the spec's `about`. Some are extensions beyond the spec
  (`HOST_EXTENSIONS` in `src/lib/lexicons.ts`).
- **Other namespaces** that those refer to: a few `com.atproto.*` schemas and four
  `community.lexicon.location.*` ones.

The standard's schemas are `org.atgrp.*`. The reference host's still matter, since apps that
work with it call them and the docs describe them, so they're shown under their own names, as
one implementation's, and never under the standard's. The docs name them `fyi.opensocial.*`
and link to their pages under `/reference/lexicons/fyi-opensocial-*/`.

The standard's prefix is `STANDARD_PREFIX`, set in `src/lib/site.ts` with the site's name and
domain, and the host's is `HOST_PREFIX` in `src/lib/lexicons.ts`. The spec's README says the
Atmosphere Co-op holds both atmospheregroups.org and atgrp.org.

Page URLs use hyphens: `/reference/lexicons/org-atgrp-declaration/`. A dot in the last part
of a URL looks like a file extension to Next's dev server and to some static servers.

## Adding and updating

```sh
pnpm lexicons add org.atgrp.invite           # one schema, plus anything it refers to
pnpm lexicons add 'org.atgrp.*'              # everything published under a prefix
pnpm lexicons update                         # re-fetch everything already pinned
pnpm sync                                    # update, add new org.atgrp ones, take in the spec
```

Commit `lexicons.json` and `lexicons/` together. `pnpm sync`, which the spec sync workflow
runs daily, re-fetches every pinned schema and adds any published under the standard's prefix
since, so the standard's set stays whole. It only re-fetches the reference host's, since the
site shows a chosen subset of those (below). `docs/proposal.md` covers the sync. Every schema
in `lexicons/` gets a page.

`scripts/lexicons.mjs` resolves each NSID the way the lexicon spec describes: a `_lexicon`
TXT record on the authority domain names a DID, the DID document names a PDS, and the PDS
holds the schema as a `com.atproto.lexicon.schema` record. A prefix ending in `.*` lists that
authority's repo instead. If the system can't do TXT lookups (some sandboxes can't), the
script asks Cloudflare's DNS over HTTPS. The CID it pins is the one the PDS reports; the
script doesn't recompute it.

## Why not `lex install`

`lexicons.json` uses the same format as `lex install` from `@atproto/lex` (version 1, as
atproto.com uses), so switching to it later should be easy. It isn't used because, when last
checked on 2026-11-04:

- The stable release, `@atproto/lex` 0.4.4, refused the `fyi.opensocial` schemas. They use
  the `space-ref` string format from the spaces alpha, which 0.4.4 doesn't know.
- The spaces alpha build of `@atproto/lex` depends on other alpha packages, and npm
  resolves those to unrelated `0.0.0` releases unless each one is pinned by hand. That's a
  lot to carry for a site that only needs the JSON.

Once a stable `@atproto/lex` accepts `space-ref`, `lex install` can replace the script.

## What's here

88 schemas, last re-fetched on 2026-12-01:

- All 32 of the standard's, `org.atgrp.*`, including the seven under `org.atgrp.mod.*`.
- 47 of the reference host's: its version of the standard's records, spaces and methods
  (`declaration`, `profile`, `rule`, `labeler`, `permissions`, `configure`,
  `space`, `role`, `membership`, `acceptance`, `access`, `label`, `invite`, the `meta`,
  `members` and `inbox` spaces, and the 25 methods on `/docs/reference/methods/`), the host
  extensions apps need today (`listGroups`, `getGroupAuth`, `getJoinRequest`,
  `provisionGroup`, `basePermissions`), and `defs`.
- Five `com.atproto.*` and four `community.lexicon.location.*`, because those refer to them.

157 schemas are published under `fyi.opensocial`. The 47 here are the subset
docs.opensocial.fyi documents; the rest belong to the reference host's own product and are
left out. The index at `/reference/lexicons/` groups them as the standard, by kind; the
reference host; its extensions; and other namespaces.

The docs were last checked against the host's schemas on 2026-11-13 (`DOCS_CHECKED` in
`src/content/docs.ts`). By the re-fetch on 2026-11-30, 26 of the 47 had changed on the network,
and the docs haven't been checked against the changes.

The standard's permission sets name `com.atproto.space.policy` and `com.atproto.label.record`
as collections rather than refs, so the script doesn't fetch them, and they have no page.

A schema's page also lists the projects in the directory that use it, with what each does
with it, and a card down the right that points to the projects. Both come from `uses` in
`src/content/projects.ts`, which names schemas by their published names, the ones a real app
calls. Today those are all `fyi.opensocial.*`. A page no project lists shows neither, and the
build stops if a project names a schema that isn't in `lexicons/`.

## Open questions

- **The reference host's schemas disagree with each other** (checked 2026-11-30). `invite`
  and `getGroupAuth` describe the inbox as `fyi.opensocial.invites`, though the space is
  published as `inbox`. `updateProfile` and `provisionGroup` list join policies as
  `profile#open`, `#request` and `#invite`, where `defs#joinPolicy` has `open`, `approval`
  and `invite`.
- **Some host schemas can't be resolved by NSID** (checked 2026-11-04). Eight published
  schemas have NSIDs one level deeper: `fyi.opensocial.actor.*`, `.channel.*`,
  `.conversation.*` and `.embed.*`. Their authority domains (`actor.opensocial.fyi` and so on)
  have no `_lexicon` TXT record. `pnpm lexicons add 'fyi.opensocial.*'` still gets them,
  because it lists the repo instead.
- **Calendar schemas.** `community.lexicon.location.*` resolves from the network, from
  lexicon.community's account. The `community.lexicon.calendar.*` schemas that the docs'
  events example uses (`/docs/build/example-events/`) haven't been checked.

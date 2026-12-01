<!-- A draft for Dame to rewrite. -->

# Atmosphere Groups site

The website for Atmosphere Groups, a proposed standard for groups on atproto. It will be at
[atmospheregroups.org](https://atmospheregroups.org).

The site shows the spec and its lexicons, makes the case for groups on its landing page, and
keeps a directory of projects that use the standard. It isn't an app or a host. Groups live on
hosts, such as the reference host at opensocial.fyi, and the site documents what those hosts
and the apps that talk to them share. The idea for the site came from Bryan Newbold's
[post on the atmosphere community forum](https://discourse.atmosphere.community/t/website-for-opensocial-group/1308)
on 2026-10-02, with [standard.site](https://standard.site) as the model.

The spec isn't written here. It's on tangled,
[tangled.org/atmospheregroups.org/spec](https://tangled.org/atmospheregroups.org/spec), and the
site shows a copy of it. The standard is talked over in the
[community standards working group](https://discourse.atmosphere.community/c/wg/community-standards-wg/46)
on the same forum.

The standard was called Open Social until 2026-11-17. The reference host and its published
schemas (`fyi.opensocial.*`) still use that name. The standard's own lexicons are
`org.atgrp.*`, as the spec names them and as they're published. The site's name, domain and
that prefix are each set once, in `src/lib/site.ts`.

## Running it

It needs Node 22 or later and pnpm.

```sh
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # static site in out/
pnpm preview      # serve out/ locally
pnpm check        # Biome lint and format check (pnpm format to fix)
pnpm typecheck
```

The build is a plain static site, with no server, so any static host can serve `out/`. Search
is built by `pnpm build` after Next.js finishes, so it isn't there under `pnpm dev`.

To see whether the copy of the spec is behind tangled, run `pnpm proposal check`, and to bring
it up to date, `pnpm proposal update`. A GitHub Action runs the check daily and opens an issue
when it's behind. To add a published schema to the lexicon reference, run
`pnpm lexicons add <nsid>`.

## Where things are

- `src/app/`: the pages. The landing page is `page.tsx`, and the site's other pages are under
  `(site)/`.
- `src/components/landing/`: the landing page, and its words in `copy.ts`.
- `src/content/`: the projects directory, the docs' order, the made-up example groups and
  apps, and the words of Start building, the page that is also the prompt for AI agents.
- `proposal/`: the copy of the spec, and `lexicons/`: the published schemas the reference
  pages are made from. Neither is edited by hand.
- `docs/`: notes for people working on the site.
  - [site.md](docs/site.md): what's on the site and how the code is laid out
  - [landing-page.md](docs/landing-page.md): how the landing page works
  - [hosting.md](docs/hosting.md): building, deploying and moving hosts
  - [lexicons.md](docs/lexicons.md): how the schemas are fetched and shown
  - [proposal.md](docs/proposal.md): how the spec is copied and shown, and the daily check
    that notices when the copy falls behind
  - [building-with-agents.md](docs/building-with-agents.md): open questions about building
    with an AI agent, and Start building, the page and prompt for it

## Adding a project to the directory

The directory in `src/content/projects.ts` is curated: the team decides what goes in it, and
what it says a project does with each schema comes from the project's own docs or code. If
you're building something with groups, say so on the
[community forum](https://discourse.atmosphere.community/t/website-for-opensocial-group/1308).

## Other people's work in this repository

- `proposal/` is a copy of the spec on tangled, which belongs to its authors: its text under
  CC BY 4.0, its lexicons under MIT.
- `lexicons/` holds schemas other people publish on the network: `org.atgrp.*` from the
  standard's account at lex.atgrp.org, `fyi.opensocial.*` from the reference host,
  `com.atproto.*` from atproto, and `community.lexicon.location.*` from lexicon.community.
- The docs in `src/app/(site)/docs/` are adapted from
  [docs.opensocial.fyi](https://docs.opensocial.fyi), written by Chad Miller. Each adapted
  page names the page it came from and credits him.
- `assets/share/` holds Roboto Flex, under the SIL Open Font License (`assets/share/OFL.txt`).

## License

No license has been chosen yet. Whatever license the site's own code and words take, the work
listed above stays under its authors' terms.

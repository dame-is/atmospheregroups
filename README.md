# Atmosphere Groups site

The website for Atmosphere Groups, a proposed standard for groups on atproto, live at
[www.atmospheregroups.org](https://www.atmospheregroups.org).

The site shows the spec and its lexicons, makes the case for groups on its landing page, keeps a
directory of projects that use the standard, and has Start building, a page on where to begin
that also serves as a prompt for an AI agent. It isn't an app or a host. Groups live on hosts,
such as the reference host at opensocial.fyi, and the site documents what those hosts and the
apps that talk to them share. The site started from Bryan Newbold's
[post on the Atmosphere community forum](https://discourse.atmosphere.community/t/website-for-opensocial-group/1308),
with [standard.site](https://standard.site) as the model.

The spec isn't written here. It's on tangled,
[tangled.org/atmospheregroups.org/spec](https://tangled.org/atmospheregroups.org/spec), and the
site shows a copy of it. The standard is talked over in the
[community standards working group](https://discourse.atmosphere.community/c/wg/community-standards-wg/46)
on the same forum.

The standard's own lexicons are `org.atgrp.*`, as the spec names them and as they're published.
The reference host and its schemas (`fyi.opensocial.*`) use the standard's earlier name, Open
Social. The site's name, domain and lexicon prefix are each set once, in `src/lib/site.ts`.

## Running it

It needs Node 22 or later and pnpm.

```sh
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # static site in out/
pnpm preview      # serve out/ locally
pnpm check        # Biome lint and format check
pnpm format       # fix what pnpm check finds
pnpm typecheck
```

The build is a plain static site, with no server, so any static host can serve `out/`. After
Next.js finishes, `pnpm build` runs `scripts/postbuild.mjs`, which builds the search index with
Pagefind only when the docs are in the build. The production build (`SITE_INDEXABLE=true`) leaves
the docs out, so it has no search, and `pnpm dev` never has search.
[docs/hosting.md](docs/hosting.md) covers this and the environment variables.

To bring the copy of the spec and the published lexicons up to date, run `pnpm sync`. A GitHub
Action runs it daily and opens a pull request when something changed
([docs/proposal.md](docs/proposal.md)). `pnpm proposal check` says whether the copy of the spec
is behind tangled. To add a published schema to the lexicon reference, run
`pnpm lexicons add <nsid>`.

## Where things are

- `src/app/`: the pages. The landing page is `page.tsx`, and the site's other pages are under
  `(site)/`. Route handlers there write plain files at build time: `llms.txt`,
  `llms-full.txt`, `prompt.txt`, `robots.txt`, `sitemap.xml`, the share pictures, and each
  page's Markdown copy from an `index.md` folder beside the page. `proposal/` sends old links
  on to `/spec/`.
- `src/components/landing/`: the landing page, and its words in `copy.ts`.
- `src/content/`: the projects directory, the docs' order, what each page is called and how it
  describes itself, the made-up example groups and apps, and the words of Start building.
- `src/lib/site.ts`: the site's name, domain, lexicon prefix and build-time settings.
- `proposal/`: the copy of the spec, and `lexicons/`: the published schemas the reference
  pages are made from. Neither is edited by hand.
- `scripts/`: `proposal.mjs` and `lexicons.mjs`, behind `pnpm proposal` and `pnpm lexicons`;
  `postbuild.mjs`, the step after `next build`; and three that make committed files, which the
  build doesn't run: `share-fonts.py` (the share pictures' fonts in `assets/share/`), `badge.py`
  (the badges in `public/badge/`) and `stars.mjs` (`public/night-stars.svg`).
- `docs/`: notes for people working on the site.
  - [site.md](docs/site.md): what's on the site and how the code is laid out
  - [landing-page.md](docs/landing-page.md): how the landing page works
  - [hosting.md](docs/hosting.md): building, deploying, the domain and moving hosts
  - [lexicons.md](docs/lexicons.md): how the schemas are fetched and shown
  - [proposal.md](docs/proposal.md): how the spec is copied and shown, and the daily check
    that notices when the copy falls behind
  - [building-with-agents.md](docs/building-with-agents.md): Start building, the page and
    prompt for building with an AI agent, and open questions about it

## Adding a project to the directory

The directory in `src/content/projects.ts` is curated: the maintainers decide what goes in it,
and what it says a project does with each schema comes from the project's own docs or code. If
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

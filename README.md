# Open Social site

The site for Open Social, a proposed standard for groups on atproto. It will live at
[opensocial.group](https://opensocial.group).

This is a scaffold. Styling is a plain baseline until there's a design direction, the
landing page is a placeholder that follows the order in the site plan, and no content
from the old site has moved in yet. The plan for what to keep is in
[docs/content-inventory.md](docs/content-inventory.md).

## Run it

Needs Node 22 or later and pnpm.

```sh
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # static site in out/
pnpm preview      # serve out/ locally
pnpm check        # Biome lint and format check (pnpm format to fix)
pnpm typecheck
```

## How it's put together

Next.js (App Router), React and MDX, built as a static export: `pnpm build` writes plain
HTML, CSS and JS to `out/`, so any static host can serve it.

```
src/app/                    routes
  layout.tsx                header, footer, theme script
  page.mdx                  the landing page
  reference/lexicons/       the lexicon reference, generated from lexicons/
  robots.ts, sitemap.ts
src/components/             React components
src/lib/site.ts             site name, URL, and whether search engines may index it
src/lib/lexicons.ts         loads the schemas for the reference pages
src/mdx-components.tsx      components every MDX page gets
lexicons.json, lexicons/    pinned lexicon schemas (see docs/lexicons.md)
scripts/lexicons.mjs        fetches them from the network
docs/                       notes for people working on the site
```

Any `page.mdx` under `src/app/` is a page. Export `metadata` from it to set the title.

Light and dark mode follow the system, with a toggle in the header. Colors are CSS
variables at the top of `src/app/globals.css`.

## Hosting

Vercel for now, built so it can move to Cloudflare or another static host without
changes. Search engines are kept out unless `SITE_INDEXABLE=true`. Details, and what the
static build rules out, in [docs/hosting.md](docs/hosting.md).

## Lexicons

The reference pages are generated from the published `fyi.opensocial.*` schemas, shown
under the proposal's `group.opensocial.*` names. To add one:

```sh
pnpm lexicons add fyi.opensocial.invite
```

How that works, and what it found, in [docs/lexicons.md](docs/lexicons.md).

## Background

The build brief and the site plan are in Dame's lab repo,
`dame-is/atmospheric-groups-lab`, under `project/`. Much of the content to come is
reused from [docs.opensocial.fyi](https://docs.opensocial.fyi), written by Chad Miller.

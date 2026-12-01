# Hosting

The site is hosted on Vercel. It has to be able to move to Cloudflare, or anywhere else,
without code changes, and it does that by being a plain static site.

## What a build produces

`pnpm build` runs `next build` with `output: "export"`, then `scripts/postbuild.mjs`, and
writes everything to `out/`:

- every page as `path/index.html` (`trailingSlash: true`), so a host only has to serve a
  directory's `index.html`
- `404.html` for missing pages
- `robots.txt` and `sitemap.xml`
- `llms.txt`, `llms-full.txt` and `prompt.txt` (Start building's prompt)
- each page's copy in Markdown, as `path/index.md` beside its `index.html`
  (`src/lib/markdown.ts`), for agents
- `share.png` and `share/`, the pictures a shared link shows, one for each page
- the JS and CSS under `_next/`
- the search index under `pagefind/`, in a build that keeps the docs

Nothing runs on a server at request time. `pnpm preview` serves `out/` locally the way a
static host would.

## The docs and search

The post-build step does two things to the finished pages:

1. On the production build (`SITE_INDEXABLE=true`) it deletes the docs, `out/docs/`
   (`LEFT_OUT` in `scripts/postbuild.mjs`). They stay in the repo and in preview builds.
   Nothing on the site links to them, and they're marked noindex and left out of the sitemap
   and `llms.txt`, so deleting them breaks no link.
2. If the docs are still there, as in a preview or a local build, it runs
   [Pagefind](https://pagefind.app) over the docs, the spec, its lexicons and the lexicon
   reference (the parts marked `data-pagefind-body`) and writes `out/pagefind/`. The search
   box at the head of the docs' contents (`src/components/docs/DocsSearch.tsx`) reads it in
   the browser. That box is the only one on the site, so the production build has no search
   index.

A host has to run `pnpm build`, not `next build` on its own, or the production build keeps the
docs and a preview has no search.

`DOCS_SHOWN` in `src/content/docs.ts` is the switch for the docs. While it's false, the docs
are noindex and left out of the sitemap and `llms.txt`. To bring them back:

1. Set `DOCS_SHOWN` to true.
2. Take `out/docs` off `LEFT_OUT` in `scripts/postbuild.mjs`.
3. Link them again: `MAIN_LINKS` in `src/lib/nav.ts`, the foot's columns in
   `src/components/site/Foot.tsx` (the landing page ends on the foot too), and the 404 page
   (`src/app/not-found.tsx`), which says the docs are off the site.

The docs have no Markdown copies or share pictures of their own yet (`src/lib/markdown.ts`,
`src/lib/share/cards.ts`).

## Environment variables

All are read at build time, so changing one needs a rebuild.

| Variable | Default | What it does |
| --- | --- | --- |
| `SITE_URL` | `https://www.atmospheregroups.org` | The canonical origin, used in metadata, the sitemap, `llms.txt` and the prompt's links |
| `SITE_INDEXABLE` | unset | `true` marks the production build: it lets search engines index the pages, names the sitemap in `robots.txt`, and leaves out the docs. Anything else adds `noindex, nofollow` to every page |
| `VERCEL` | set by Vercel | `1` on Vercel's own builds, which turns on Vercel Web Analytics (see Analytics, below). Don't set it yourself |

If `SITE_URL` is unset, every build uses the `www` address of the domain in `src/lib/site.ts`,
which is the canonical one (see The domain, below). Set `SITE_URL` only for a build that should
name some other address, such as a copy of the site on a host the domain doesn't point at yet.

`robots.txt` lets every crawler in, on every build (`src/app/robots.ts`). On a build that isn't
the production build, the `noindex` tag on each page keeps it out of search. A crawler shut out
by `robots.txt` would never read the tag, and a search engine can still list a page's bare
address from links to it elsewhere.

`SITE_INDEXABLE` is `true` in the Vercel project's production environment only, so
www.atmospheregroups.org is open to search engines, names its sitemap and leaves out the docs,
while preview builds stay `noindex`. Never set it for previews. A new host needs it set the same
way, on its production build alone.

## Vercel

Import the repo as a new project. `vercel.json` tells Vercel to treat it as a plain static
site, not a Next.js app (`"framework": null`): run `pnpm build`, then serve what's in `out/`.
Vercel's Next.js preset deploys its own copy of the build and ignores anything written to
`out/` afterwards, which would keep the docs in production and lose a preview's search index.
Served this way, Vercel does what any other static host will. Node comes from `engines` in
`package.json`. `SITE_INDEXABLE` is set for production only (see Environment variables, above).
Previews and demos run on the project's `vercel.app` addresses.

`vercel.json` also sets `trailingSlash: true`, so an address without its last slash is sent on
to the one with it, and a few headers:

- Everything under `/_next/static/` is sent with
  `Cache-Control: public, max-age=31536000, immutable`. Those files are named after their
  contents, or sit in a folder named after the build, so a new build never changes a file at
  an old address. Without the header, Vercel sends `max-age=0, must-revalidate` for every
  static file, and each visit checks all of them again before the page can paint.
- Every page's copy in Markdown (`/:path*/index.md`) and `/prompt.txt` are sent with
  `X-Robots-Tag: noindex`, so search results lead to the pages rather than their copies.
  `llms.txt` and `llms-full.txt` are left as they are.

It's the one file to drop when the site moves, and its headers go to the next host's own
config (see Moving to Cloudflare, below).

Vercel sets `NEXT_DEPLOYMENT_ID` for its builds, and `next.config.ts` deletes it before Next
reads it. With a deployment ID, Next expects an `x-nextjs-deployment-id` header on each page's
data, which only a Next server sends. Served as static files, every link inside the site would
then load a whole new page, and the change between parts of the site
(`src/components/motion/Horizon.tsx`) would never get to open on the new page. Without it,
Next compares the build ID written into the data, which still sends a tab left open across a
deploy to the new build. A build with the ID left in has `?dpl=` on its script and stylesheet
addresses, so look for that if links start loading whole pages.

The build downloads the fonts from Google Fonts (`next/font/google`, `src/lib/fonts.ts`), so it
needs network access. Vercel and Cloudflare builds have it.

### Analytics

The site counts visits with [Vercel Web Analytics](https://vercel.com/docs/analytics),
through `@vercel/analytics` in the root layout (`src/app/layout.tsx`). Vercel says it uses
no third-party cookies and tells visitors apart by a hash of the request, which it discards
after 24 hours ([its privacy notes](https://vercel.com/docs/analytics/privacy-policy)). It
counts a view when a page loads and again on each link inside the site, since those don't
load a whole new page. The numbers are in the project's Analytics tab on Vercel, where Web
Analytics has to be turned on once before anything is counted.

The page loads Vercel's script from a path on the site that only Vercel serves:
`/_vercel/insights/script.js`, or a random path Vercel picks at build time and hands the
package. So the layout adds it only when Vercel builds the site: Vercel sets `VERCEL=1` on its
builds, and `site.analytics` in `src/lib/site.ts` reads it. A build anywhere else, `pnpm build`
on your own machine included, has no analytics and asks for nothing. Preview builds on Vercel
count too, and the Analytics tab can show production and previews apart.

## Moving to Cloudflare

Either of these should work with no code changes. Neither has been tried.

**Workers with static assets.** Add a `wrangler.jsonc`:

```jsonc
{
  "name": "atmospheregroups-site",
  "compatibility_date": "2026-11-01",
  "assets": {
    "directory": "./out",
    "not_found_handling": "404-page"
  }
}
```

then `pnpm build && npx wrangler deploy`. Cloudflare's default `html_handling`
(`auto-trailing-slash`) serves `path/index.html` at `path/`, which matches the build.

**Pages.** Connect the repo with build command `pnpm build` and output directory `out`.
Set the Node version with the `NODE_VERSION` variable or `.nvmrc`, which is in the repo.

For either, the headers in `vercel.json` go in a `_headers` file in `public/`, which the
build copies into `out/`. Cloudflare also sends `max-age=0, must-revalidate` for static files
unless told otherwise:

```txt
/_next/static/*
  Cache-Control: public, max-age=31536000, immutable

/index.md
  X-Robots-Tag: noindex

/*/index.md
  X-Robots-Tag: noindex

/prompt.txt
  X-Robots-Tag: noindex
```

Either way the analytics stay behind, since they're Vercel's (see Analytics, above). Counting
visits on Cloudflare would need its own analytics, which hasn't been looked into.

## Anywhere else

Any host that serves files from a folder works: upload `out/`, serve `index.html` for
directories, and serve `404.html` for anything missing.

## What the static build rules out

Static export can't use Next features that need a server at request time:

- middleware or proxy
- server actions
- incremental static regeneration (ISR) and on-demand revalidation
- route handlers that read the request (static ones are fine with
  `export const dynamic = "force-static"`)
- the image optimizer (`images.unoptimized` is on, so `next/image` serves files as they are)
- `redirects` and `headers` in `next.config.ts`, which static export ignores

Most of what a docs and promo site needs works without these: search runs in the browser,
from an index made at build time, data from the network can be fetched at build time, and a
scheduled rebuild can keep it fresh.

A redirect can be a page. `src/components/Redirect.tsx` puts a meta refresh in the page's
HTML, which sends the browser on as soon as it loads, with or without JS, and replaces the
location when a link inside the site leads there. With JS, a small script in the page goes
first and keeps the address's `#section`, which the meta refresh drops. That moves with the
site and needs no host config, but crawlers and link previews see a page first, not an HTTP
redirect. Such a page is noindex and gives link previews the destination's title, description
and picture (`moved` in `src/lib/meta.ts`). `/proposal/` and `/proposal/lexicons/` use it
(`src/app/proposal/`) to send old links on to `/spec/` and `/spec/lexicons/`. Next's own
`redirect()` doesn't do this in a static export: it writes an empty page that only moves once
its JS has loaded.

`/llms.txt`, `/llms-full.txt` and `/prompt.txt` are route handlers marked `force-static`
(`src/app/llms.txt/route.ts` and the folders beside it), so the build writes them as plain
files like any page. So are the pages' copies in Markdown, each a route in an `index.md`
folder beside its page (`src/app/(site)/spec/index.md/route.ts`), the lexicons' listed with
`generateStaticParams`. A static host serves them by their extension, as `text/markdown`.
Answering a request that asks for Markdown (`Accept: text/markdown`) with the copy, at the
page's own address, would need the host's config: a rewrite on Vercel, or Cloudflare's own
conversion, which turns any page's HTML into Markdown. Neither is set up.

The share pictures are routes too, drawn from the copy at build time: `/share.png`
(`src/app/share.png/route.tsx`), the landing page's, and one for every other page under
`/share/` (`src/app/share/[name]/route.tsx`, which lists them with `generateStaticParams`).
They're routes with a file extension rather than Next's `opengraph-image` convention, which
writes a file with no extension: a static host can't serve that as a PNG, and with
`trailingSlash` on, Vercel sends it on to an address with a slash after it.

If real HTTP redirects or headers are needed, they go in the host's own config (`vercel.json`
on Vercel, `_redirects` and `_headers` on Cloudflare). Keep that list short, since it has to be
rewritten when the site moves.

If something does need a server, the options are to stay on Vercel and drop the static export,
or use [OpenNext](https://opennext.js.org/cloudflare) on Cloudflare. Either is a bigger move
than anything above, so decide on it deliberately.

## The domain

atmospheregroups.org points at whichever host serves production. To move hosts, deploy there
first, then change DNS. Pointing the site at a new host only changes the apex and `www`
records. The domain isn't final; the one the site uses is set in `src/lib/site.ts`.

The canonical address is `www.atmospheregroups.org`. Every page's canonical link, the sitemap,
`llms.txt` and the prompt name it. On Vercel the bare domain sends people on to it with a 308,
and atgrp.org and www.atgrp.org, attached to the same Vercel project, send people on to it with
a 307 (checked 2026-12-01). A new host has to send all three on the same way.

The standard's lexicons are published under atgrp.org, not this domain, so atmospheregroups.org
needs no `_lexicon` record (see `docs/lexicons.md`).

`_atproto.atmospheregroups.org` has a TXT record (`did=did:plc:epbi6paber3mxm7237xkwvj5`)
that makes atmospheregroups.org the standard's atproto handle, the one its Bluesky account
and its repository on tangled go by (checked 2026-12-01). Moving hosts must leave it in
place, or the handle breaks. Nothing else about the domain's DNS has been checked from this
repo.

### opensocial.group

The standard's earlier domain, opensocial.group, isn't used by the site, but it has records
that anything done with it, such as sending it on to atmospheregroups.org, has to leave alone
(checked 2026-12-01):

- `_atproto.opensocial.group` has a TXT record naming the same account. The account's DID
  document names only atmospheregroups.org as its handle.
- The apex points at what looks like the registrar's parking address, with an SPF record for
  the registrar's email forwarding.

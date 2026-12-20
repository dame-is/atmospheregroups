# How the site is put together

What's on the site, how each part works and where it lives in the code. The README has the
commands. The landing page has its own notes, in [landing-page.md](landing-page.md), and the other
notes here go further into hosting, the lexicons, the spec's copy and building with agents.

## What's on it

The landing page, Liftoff, is the home page at `/` ([landing-page.md](landing-page.md)). After its
opening come six parts. The last, Get started ("Make something for your people."), leads with
Start building, a card in signal mustard, with the way to the spec under it. A row of projects
and the foot close the page. Behind it:

- **"Same group, every app."** (`src/components/landing/EveryApp.tsx`), on the landing page: a
  phone with five made-up apps wiping across its screen one after another behind a line of the
  signal mustard. Each has its own name, mark, colors and layout (an events app, a photos app, a
  book tracker, a chat app and a fitness tracker, drawn in `apps.tsx` and listed in
  `src/content/demo-apps.ts`), and Matchbox Coffee Shop's row (its picture, name and regulars) is
  drawn in the same place in every one, so it's the one thing on the screen that doesn't move.
  Labels beside the phone point at the group and the app. It plays while it's in view, with a bar
  under each app's name. The apps' names haven't been checked against real apps yet.
- **How a group works** (`/story/`): short animated scenes, two on one made-up person's account
  and the apps she signs in to, then ten that follow one made-up book club, from a group being
  its own account to looking like itself, what the person and the group each keep, and starting
  to build. It's a page of its own, outside the
  (site) layout, with no running head or foot: on a wide screen the story plays in a phone like
  EveryApp's beside its title and a list of scenes, and on a phone it fills the screen. The last
  scene links to the landing page, Start building and the spec. Each scene plays once and holds;
  the reader moves on with Back and Next. Next fills up as the scene plays, in step with its bar
  along the top, and goes solid once it has played out; left a few seconds after that, it gives
  a small nudge now and then. The reader can also step with the bars,
  the chapter list beside the phone, a tap on either side or the arrow keys. With less motion set,
  each scene shows its last frame. The
  scenes and their words are in `src/content/story.ts`; the drawing is in `src/components/story/`,
  which reuses the landing page's clouds. It's unlisted: nothing links to it, it's marked noindex
  and left out of the sitemap, and it has no Markdown copy, so it's shared by its address alone. Its
  note names the spec commit it was checked against (`STORY_PAGE.checked`).
- **The spec** (`/spec/`): the spec for the standard in full, from a copy of its repository on
  tangled (`proposal/`, made by `pnpm proposal update`), as written: its README and `spec.md` on
  one page, with its sections numbered the way a spec numbers them and each lexicon's name linked
  to its page. The docs aren't in the production build, so the spec and its lexicons are where
  the site says what the standard is, and the running head lists Spec first. Each of its lexicons
  has a page under `/spec/lexicons/`, made by the same component as the published schemas', which
  says where the spec names it, whether the schema published under its name is the same, and
  links to the reference host's schema of the same short name. Its pages sit in the docs' frame,
  with their own contents down the left: the text, then the lexicons by kind, in the order of the spec's own
  tables, then the published schemas. What the site does to the text, how a daily check notices
  when the copy falls behind, and what's still open, is in [proposal.md](proposal.md). Its old
  addresses, `/proposal/` and `/proposal/lexicons/`, send people on to the same place under
  `/spec/`, keeping any `#section`.
- **The docs** (`/docs/`), adapted from [docs.opensocial.fyi](https://docs.opensocial.fyi), which
  Chad Miller wrote. Each adapted page says where it came from and credits him. They were last
  checked against the spec and the published schemas on 2026-11-13 (`DOCS_CHECKED` in
  `src/content/docs.ts`), and lines that were out of date on the old site (the alpha pin, "runs in
  production" and others) are corrected. Two pages are new to this site: What travels between apps
  (`/docs/what-travels/`), which every other page can point to so none of them has to overclaim,
  and the works-with badge (below). While `DOCS_SHOWN` in `src/content/docs.ts` is `false`,
  nothing links to the docs, they're marked noindex and left out of the sitemap and llms.txt, and
  the production build takes them out. They stay in the repo and in every preview build
  ([hosting.md](hosting.md)).
- **Section numbers** in the docs, the way a spec numbers its sections: the part, then the page
  (Spaces, the first page of the second part, is 2.1), then the page's own sections (2.1.1). They
  come from the order in `src/content/docs.ts` and show in the contents, each page's title and
  section headings, On this page, the links under each page and llms.txt.
- **On paper**: a page in the docs' frame (the docs, the spec and the lexicon pages) printed or
  saved as a PDF is the article alone, ink on white whatever the screen was set to, with each
  link's address written after it, the page's own address at the end and the sheets numbered where
  the browser can. The print rules sit at the end of `site.css`, `head.module.css`,
  `foot.module.css`, `docs.module.css`, `prose.module.css` and `lexicon.module.css`, and Start
  building and the directory have their own in their pages' CSS modules.
- **The works-with badge** (`/docs/build/badge/`): a badge an app's site can show, long with the
  name or short, by day or night, and the HTML to show it with. The files are SVGs in
  `public/badge/`, drawn with the words as outlines by `scripts/badge.py` from the share picture's
  fonts, and committed. They spell out the site's name, so the build stops if the name in
  `src/lib/site.ts` changes until they're drawn again (`src/lib/badge.ts`). Nothing checks yet
  whether an app that shows it works with groups.
- **The lexicon reference** (`/reference/lexicons/`): a page per published schema: the standard's
  `org.atgrp.*`, the reference host's `fyi.opensocial.*` with its extensions, and what they refer
  to (see [lexicons.md](lexicons.md)). It sits in the spec's frame, as "Published lexicons". Each
  page links to the spec's lexicon of the same name, where there is one.
- **Start building** (`/build/`): what to read before building with the standard, what it builds
  on, a group host to run and build on, what to know before writing code, and what an AI agent
  helping someone should do first. The group host is group-host, open source on GitHub, which it
  points at as code to read, run, or fork as the start of a host of one's own, and which the foot's
  Get started links to as Run a group host. The page is written for people and for agents, so the
  same words are the prompt. It leads with them: under its title, a button copies them as Markdown,
  for someone to paste into whatever AI app they use, with a line under it giving the page's
  address, for an agent that can open links, and `/prompt.txt`, which serves them as a plain file.
  The words are in `src/content/build.ts`, which makes both the page and the Markdown, so they
  can't drift apart. The landing page leads with it as Get started's card, which the opening's Get
  started goes down to; the spec's page has it as the last of the facts about its copy; the foot
  lists it under Get started; and the running head has it in the menu on a phone, on every page
  (`StartBuilding.tsx` in `src/components/build/`). What's still open is in
  [building-with-agents.md](building-with-agents.md).
- **The running head** has Spec, Projects and Discuss, which goes to the community standards
  working group's category on the Atmosphere community forum. The foot links there too. After them,
  on a wide screen, come Get started and the day and night switch. All of them are buttons of one
  height, the same distance apart: Get started filled with signal mustard, the only thing in the
  head in it, and the rest ruled in a muted ink that turns full under the pointer. The section
  you're in has its button ruled in full ink and its piece of the head's rule filled in with signal
  mustard. On the landing page Get started scrolls down to its part; from any other page it opens
  the landing page there (`GET_STARTED` in `src/lib/nav.ts`). On a phone the menu has the way to
  Start building instead.
- **The projects directory** (`/projects/`), from `src/content/projects.ts`, which the
  maintainers curate. Only confirmed projects are listed: Grain, redthat, Zeens, cusee.me,
  Waystation and Afterm.at so far. A project can be marked `draft` until it's confirmed, and the
  page then says the list is a draft. After them come the
  two empty places the landing page has, "Your app here" and "Your project here" (`OPENINGS` in
  `src/content/projects.ts`), each a row that goes to the landing page's Get started, with a dashed
  rule under it and its name in the softer ink. The same list shows in two other places: three of
  the projects, picked at random on each visit, on the landing page under Get started, each a
  picture standing on the horizon, under a heading of its own; and on each lexicon's page, the
  projects that use that schema and what each does with it, with a card down the right. A project's
  picture is a file in `public/projects/` (`screen.image`): a screenshot, or a picture of its own,
  like Grain's picture for its groups. Every project has one, since any of them can come up on the
  landing page. Where a project has a clear logo (Zeens, redthat, Waystation and Afterm.at), its
  picture is that logo, large, as its own site or share picture draws it, on its own colors, over a
  screenshot of a public page in a frame that runs off the bottom. Nothing is added beyond the
  logo. cusee.me, which has none, has a screenshot of its demo room. The screenshots show no one's
  posts or faces: Zeens' home page is cropped above its members' photos, redthat shows its circles
  and Waystation its sign-in. One without a picture gets a drawn one
  (`src/components/projects/Screen.tsx`). What Grain does with each schema is taken from the docs
  (Adding groups to an existing app).
- **`/llms.txt` and `/llms-full.txt`**: the spec and the docs as one Markdown file, and the same
  with every schema, published and the spec's own, generated from the same sources as the pages
  (`src/lib/llms.ts`). While the docs aren't shown, both leave them out. Both list the pages' own
  copies in Markdown, below, and every page names `/llms.txt` in its head (`rel="describedby"`, in
  the root layout).
- **Each page in Markdown**: the landing page, Start building, the spec, both lists of lexicons and
  each lexicon, and the directory, each at its address with `index.md` after it
  (`/spec/index.md`), as llms.txt suggests for an address ending in a slash. Each page names its
  copy in its head as an alternate of type `text/markdown` (`pageMeta` in `src/lib/meta.ts`). The
  HTML already has every page's words in it, but most of each file is Next's own copy of the page
  for the script, and the landing page's words sit among its drawings' made-up ones, so an agent or
  a crawler fetching a page gets a dense file. The copies are the words alone, made from the same
  sources as the pages (`src/lib/markdown.ts`), and written as plain files at build time by a route
  in an `index.md` folder beside each page. A lexicon's copy gives its schema whole rather than in
  tables. The docs have none yet. On Vercel the copies and `/prompt.txt` are served with
  `X-Robots-Tag: noindex` (`vercel.json`), so search results show the pages themselves.
- **Search** over the docs, the spec's pages and the lexicon pages, in a box at the head of the
  docs' contents. [Pagefind](https://pagefind.app) builds the index from the finished pages after
  `next build` (`scripts/postbuild.mjs`), and the browser reads it, so it needs no server. The box
  is only in the docs' contents, so the index is built only when the docs are in the build: a
  preview build has search and the production build doesn't. It isn't there under `pnpm dev`; use
  `pnpm build && pnpm preview` to try it.
- **What a page says about itself**: its tab's title, its sentence in search results, and the
  title, sentence and picture a link to it shows when it's shared. Every page in the production
  build sets its own through `pageMeta` (`src/lib/meta.ts`), from the words the page goes by, so
  they can't fall out of step with it:
  - The landing page's title is the site's name and the line under it in the foot
    (`site.about`), and a shared link calls it by the name alone. Its description is the opening's
    first line and the sentence under it (`DESCRIPTION` in `src/components/landing/copy.ts`), and
    its picture has the second line, so a preview says the whole opening.
  - The spec's page, the two lists of lexicons, the projects directory and Start building have
    their names and descriptions in `src/content/pages.ts`, which their own top lines read too.
    Start building's description is its lede. The spec's description is its own lede, the spec's
    first sentence as written (`specLede` in `src/lib/proposal.ts`). A shared link to the
    directory goes by its top line, "Already using" and the site's name, while its tab says
    Projects, and its description is its lede.
  - A lexicon's title is its name. Its description starts with a sentence on what it is and
    whose: "A record in the spec for Atmosphere Groups.", "A record in the Atmosphere Groups
    standard, as published on the network.", or one naming the reference host or another
    namespace, with the kind and the site's name filled in (`whatItIs` in
    `src/lib/lexicons.ts`). The opening of the schema's own description follows (`describe`).
    The first sentence tells the spec's copy of a schema from the published one, which share a
    name and a description, and stands alone for a schema that has no description.
  - The page for a missing address has a title and a sentence, and names no address, since the one
    file stands in for every address with nothing at it.
  - The spec's old addresses under `/proposal/` say what the page they send to says and show its
    picture, because a link preview reads a page before it's sent anywhere.
  - The docs' pages each carry a title and a description of their own, and share the landing
    page's picture while they're off the site.

  The root layout holds what's left for a page that names nothing (`src/app/layout.tsx`). Next
  merges metadata a whole field at a time, so a page that named only its picture would lose the
  rest of what the layout says about sharing, which is why pages take all of it from `pageMeta`.
- **The share pictures**: the picture a link shows when it's shared. Each page in the production
  build has one of its own: the landing page's at `/share.png`, which a page without one shows
  too, and the rest under `/share/`, one PNG each, named after the page's path (`/spec/lexicons/` is
  `/share/spec-lexicons.png`). What each says is in `src/lib/share/cards.ts`, read from the same
  words as the page's title and description: a title, a sentence, and for a lexicon the rest of its
  name and what it is. The spec's and Start building's say the line Get started has for them on the
  landing page instead of their descriptions, so a card and a picture for the same page say the
  same thing. A picture's alt text is made from those. They're drawn at build time, so they change
  when the words do.

  The spec's picture says "Specification" in its big letters, and the list of its lexicons'
  "Specification lexicons", where the pages themselves say "The spec" and "The spec's lexicons"
  (`picture` in `src/content/pages.ts`).

  How they're drawn is in `src/components/share/`. There are three designs, and `picture.tsx` says
  which page gets which:
  - Open sky, for the landing page, the projects directory and Start building: the landing page
    once the group is set free. The title in giant paper-white letters standing on the horizon,
    their tails in the field, and the groups' clouds in their own colors in the sky. On the landing
    page's, the giant word is the last of the site's name, as it is on the page, and the headline
    is in the field. Its sky is laid out by hand (`HOME_SKY` in `OpenSky.tsx`): the book club big
    over the middle of the word, three more groups small around it and two far off, in the deeper
    sky to the right of the word's capital. It's made for that word: if the site's name changes,
    the groups go back to standing side by side until a sky is laid out for the new one. The other
    pages' pictures keep the groups side by side over their titles.
  - Paper, for the spec's page and every lexicon's: a sheet of the reading pages. Paper and ink,
    the column rules, the running head with the tagline and the stage, and the foot's color bar and
    registration mark. A lexicon's name is set the way its page sets it, the last part big under
    the rest.
  - Signal, for the two lists of lexicons: the mustard as the whole ground, ink on it, and the
    mark's cloud in ink coming in from the corner.

  Each of the three can draw any kind of page, so which page gets which is changed in one line
  there. A page that's named nowhere is drawn like the landing page.

  The words are fitted to their space from the fonts' own character widths
  (`src/lib/share/fit.ts`), since the renderer can't be asked how wide a line came out, and the
  build stops, saying which line, if one can't fit or uses a character the fonts don't have. A
  long line, like some schemas' descriptions, keeps as many whole sentences as fit. The type is
  Roboto Flex fixed at five settings, the ones the site uses for the same things, since the
  renderer can't move a variable font's axes; the files are in `assets/share/`, under the SIL Open
  Font License (`OFL.txt`), with each font's widths and how far its letters rise and fall, made by
  `scripts/share-fonts.py`, which only needs running again if the pictures' type changes. The
  clouds are the site's own, from `cloudArt` in `src/components/cloud/Cloud.tsx`, which gives the
  same drawing with its colors worked out, since the renderer can't read the page's tokens. The
  pictures are routes with a file extension, not Next's `opengraph-image` convention, because that
  writes a file with no extension, which static hosts can't serve as a picture.
- **The icons**: the icon (`src/app/icon.svg`, the mark) and the home-screen icon
  (`src/app/apple-icon.png`).

## The code

Next.js (App Router), React and MDX, built as a static export: `pnpm build` writes plain HTML, CSS
and JS to `out/`, so any static host can serve it. The CSS is grouped by which pages import it
(`cssChunking` in `next.config.ts`), so the reading pages don't load the landing page's styles.

```
src/app/                       routes
  layout.tsx                   fonts, the theme, motion and seen scripts, analytics on Vercel
  globals.css                  base rules every page shares, and fallback tokens
  site.css                     the site's tokens and type
  page.tsx                     the home page: the landing page, Liftoff
  index.md/                    the landing page as Markdown; each page under (site)/ has its own
  (site)/                      the site's own pages, with the running head and the foot:
    build/                     Start building: what to read first, and the prompt
    docs/                      the docs, in MDX
    projects/                  the directory
    reference/lexicons/        the lexicon reference, generated from lexicons/
    spec/                      the spec, and its lexicons under spec/lexicons/, from proposal/
  proposal/                    the spec's old addresses, sending people on to /spec/
  story/                       How a group works, unlisted, with no head or foot
  llms.txt/, llms-full.txt/    the spec and the docs as plain Markdown, for agents
  prompt.txt/                  Start building's prompt as a plain file
  share.png/, share/[name]/    the share pictures: the landing page's, and every other page's
  not-found.tsx, robots.ts, sitemap.ts, icon.svg, apple-icon.png
src/components/
  site/                        running head, foot, mark, menu, theme switch, new-tab links,
                               the frame pages sit in
  build/                       the way to Start building, and the button that copies its prompt
  docs/                        the docs' frame: contents, search, on this page, notes, prose styles
  proposal/                    the spec's text, its contents and its frame
  landing/                     the landing page, Liftoff, and everything only it uses
  motion/                      titles, the horizon between pages, rolling numbers, the grid's light
  projects/                    a project's picture: its own, or a drawing until there is one
  cloud/                       a group drawn as Liftoff's cloud, standing still, in SVG
  story/                       How a group works: its scenes, their marks, and the player
  share/                       the share pictures' designs, and what they're drawn with
  LexiconDoc.tsx               one schema as a reference page, published or the spec's
  HoverPrefetchLink.tsx        a link that prefetches on hover, focus or touch, for long lists
  Icon.tsx                     small line icons
  Nsid.tsx                     an NSID that wraps at its dots
  Redirect.tsx                 sends an old address on to its new one, in a static build
src/content/                   the docs' order, projects, example groups, the made-up apps,
                               Start building's words (build.ts), and what the spec's page,
                               the lists and the directory are called (pages.ts)
src/lib/site.ts                site name, domain, lexicon prefix, URL (the www address),
                               whether search engines may index it, and analytics on Vercel
src/lib/nav.ts                 the main links, and the addresses pages link to
src/lib/motion.ts              the less-motion mark on <html>
src/lib/fonts.ts               Roboto Flex and Roboto Mono
src/lib/lexicons.ts            loads the schemas for the reference pages
src/lib/proposal.ts            reads the spec's copy: its text, as one page, and its lexicons
src/lib/llms.ts                makes llms.txt and llms-full.txt from the spec and the docs
src/lib/markdown.ts            each page as Markdown, for its copy at index.md
src/lib/meta.ts                a page's title, description and share picture, as metadata
src/lib/share/                 what each page's share picture says, and how its words fit
src/lib/badge.ts               the works-with badge's files and the HTML to show one
src/lib/text.ts                splits a text into sentences, not at the dots in names
src/mdx-components.tsx         components every MDX page gets
lexicons.json, lexicons/       pinned lexicon schemas (see docs/lexicons.md)
scripts/lexicons.mjs           fetches them from the network
proposal/                      a copy of the spec's repository at one commit (see docs/proposal.md)
scripts/proposal.mjs           copies it from tangled, and checks whether the copy is behind
scripts/sync.mjs               pnpm sync: the spec and the published lexicons in one go
scripts/sync-pr.sh             opens the spec sync's pull request (run by the workflow)
scripts/postbuild.mjs          after next build: takes the docs out of the production build, and
                               builds search when they're in
.github/workflows/             the daily spec sync, which opens a pull request when something changed
assets/share/                  the share pictures' fonts (scripts/share-fonts.py makes them)
public/badge/                  the works-with badge (scripts/badge.py draws it)
public/night-stars.svg         the stars in the night sky (scripts/stars.mjs draws them)
vercel.json                    Vercel's build settings and headers (see docs/hosting.md)
docs/                          notes for people working on the site
```

Any `page.mdx` under `src/app/` is a page. Export `metadata` from it to set the title and
description. A docs page also goes in `src/content/docs.ts`, which orders the sidebar, the links
under each page and llms.txt, numbers the pages, and says which old page it was adapted from. A
page's sections are numbered from its `##` headings, so they don't carry numbers of their own. MDX
pages get these components: `<Note title="...">` for asides, and `<Badges />` and `<BadgeHtml />`,
the works-with badges and the HTML for one. Tables get a scroller and code blocks a copy button.
Code is highlighted at build time by Shiki (`@shikijs/rehype`, set up in `next.config.ts`), in a
day and a night theme.

Every link off the site opens in a new tab, so the page someone was reading stays open behind it.
The running heads, the foot, the projects, the spec's text and the docs' MDX all pass the address
through `newTab()` in `src/components/site/NewTab.tsx`, which leaves links to the site's own pages
alone. A screen reader hears that the link opens a tab from its description: one hidden note on
every page, put there by the root layout, so the link's own words don't change. A new link to
another site should go through `newTab()` or `out()` too.

The look is Liftoff's, carried through: paper and ink, the sky and the field as flat colors,
signal mustard for the one thing that matters on a screen, the twelve columns drawn as thin rules
behind everything, and a running head ruled off underneath. On the landing page the rules are drawn
on each part's own color, like lines on paper, so the type, the pictures and the cards sit on top
of them (`--lines` in `liftoff.module.css`). The mustard is a fill, with ink on it; type and small
marks straight on the day paper use a deeper mustard (`--signal-deep`), since the mustard itself is
too light to read there. One typeface, Roboto Flex, does everything by moving along its width and
weight, with Roboto Mono for code only. Both are loaded with `next/font` (`src/lib/fonts.ts`),
which downloads them at build time and serves them from the site. The giant word in the landing
page's opening is sized to fill the width from its measured width in em (`--em` in
`src/components/landing/liftoff.module.css`).

The tokens are in `src/app/site.css`, on `.site`, the wrapper every one of the site's own pages
sits in (`src/components/site/SiteFrame.tsx`), because `src/app/globals.css` sets some of the same
names on `:root` as fallbacks. Day is the default, whatever the system is set to. A switch in the
running head (in the menu, on a phone) turns it to night, and the choice is kept in localStorage:
the paper turns to the night sky and the ink to paper. Liftoff has the same night: its tokens are
in `src/components/landing/liftoff.module.css`, and its clouds, which are drawn on a canvas, are
told the hour (`setNight` in `clouds.ts`). By night a tile of stars lies under the sky where the
landing page draws one (`--night-stars` in `globals.css`). The tile is `public/night-stars.svg`,
which `node scripts/stars.mjs` writes; the same seed always gives the same tile.

### Motion

Off the landing page the site moves in a few small ways, each taken from the landing page's story.
All of them, and the landing page, stand still when the reader has asked for less motion, and none
needs a server.

A reader asks with their browser's or their system's setting (`prefers-reduced-motion`). There's
no switch for it on the site. A script in `<head>` marks `<html>` with `data-motion`, `reduce` or
`full`, from that setting before the first paint, and the styles and scripts go by the mark rather
than the media query, so one place decides and a switch could be added without touching them
(`src/lib/motion.ts`). If the setting changes while a page is open, the landing page sets its
pictures up again, still or moving, at the part they were on. Without scripts there's no mark, and
`globals.css` falls back on the media query, holding every animation and transition still.

- **The mark** (`src/components/site/mark.module.css`): the cloud's three sheets rise into place
  one after another as a page arrives, and lift apart a little when you point at the name.
- **Titles** (`src/components/motion/Breath.tsx`, `.breath` in `src/app/site.css`): a page's title
  arrives narrow and opens to its width, a word at a time, without moving any line.
- **Between parts of the site** (`src/components/motion/Horizon.tsx`): the sky opens up and the
  field opens down over the page, and close on the new one. Not within the docs.
- **Within the docs** (`src/components/motion/RollingNumber.tsx`, `DocArticle.tsx` and
  `DocTitle.tsx` in `src/components/docs/`): moving from one page to another, the title's number
  rolls to the new one like a counter, up going on through the docs and down going back, and so
  does the number in the folded contents on a narrow screen. The rest of the page rises in a moment
  behind the title, and its list of sections fades in. A page loaded fresh, or reached from another
  part of the site, is just there.
- **Day and night** (`turn` in `src/components/site/ThemeToggle.tsx`): the new theme opens out in a
  circle from the switch, where the browser has view transitions.
- **The grid** (`src/components/motion/GridLight.tsx`): the column rules nearest the mouse darken a
  little.
- **The rule under the head** (`ReadingRule` in `src/components/site/Head.tsx`): on the spec and
  its lexicons, the docs and the lexicon reference it fills as the page is read.
- **The page for a missing address** (`src/app/not-found.tsx`): FriendCorp's box with its lid up,
  and the group out over it.

Copy for the docs' order and the projects directory is in `src/content/`, and the landing page's is
in `src/components/landing/copy.ts`.

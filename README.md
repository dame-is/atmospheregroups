# Atmosphere Groups site

The site for Atmosphere Groups, a proposed standard for groups on atproto. It will live at
[atmospheregroups.org](https://atmospheregroups.org). It was called Open Social, at
opensocial.group, until 2026-11-17, and Atmospheric Groups, at atmosphericgroups.org, until
2026-11-24. The name, the domain and the prefix the lexicons are shown under are each set
once, in `src/lib/site.ts`, since none of them is final.

## What the site is for

atmospheregroups.org is the home of the Atmosphere Groups standard, at the base domain of its
lexicons. The idea comes from Bryan Newbold's
[proposal on the atmosphere community forum](https://discourse.atmosphere.community/t/website-for-opensocial-group/1308)
(2026-10-02), with [standard.site](https://standard.site) as the model: docs and
information about the standard, not an app or a hosting provider. Unlike standard.site,
this site also has to sell the idea to the people it's for, not only explain it to
developers.

It has three parts:

- **The standard:** the spec, the lexicons and the technical details of building on it
- **The pitch:** a landing page that shows what groups can be and why people would want
  one
- **Projects:** a curated directory of apps and projects that use the standard, as
  examples for anyone who wants to get involved

## Status

A first pass at the whole site in Liftoff's look. Liftoff, the landing page design that was
picked (see below), is the home page at `/`. Its last part, Get started, leads with Read the
spec, with the agent quick start under it, drawn as it is in the phone menu. Just before it, two
parts speak to the two ways in, community organizers and app makers. Behind it:

- **"Same group, every app."** (`src/components/landing/EveryApp.tsx`), on the landing
  page: a phone with five made-up apps wiping across its screen one after another behind a
  line of the signal mustard. Each has its own name, mark, colors and layout (an events app,
  a photos app, a book tracker, a chat app and a fitness tracker, drawn in `apps.tsx` and
  listed in `src/content/demo-apps.ts`), and Matchbox Coffee Shop's row (its picture, name
  and regulars) is drawn in the same place in every one, so it's the one thing on the screen
  that doesn't move. Labels beside the phone point at the group and the app. It plays while
  it's in view, with a bar under each app's name, like Liftoff's sections. The apps' names
  are placeholders that haven't been checked against real apps yet, and since the landing
  page shows them, they need checking before launch.
- **Pages kept until 2026-11-30.** The pages for each way in (app makers, community
  organizers, and friends and family), six more explorations for the landing page and a
  first pass at it were kept in the repo, out of the launch build, until 2026-11-30. They're
  in the history up to commit 26bd837. The landing page's parts for the two ways in, and
  some of its words and drawings, began in them.
- **The proposal** (`/proposal/`): the proposal for the standard in full, from a copy of its
  repository on tangled (`proposal/`, made by `pnpm proposal update`), as written: its
  README and `proposal.md` on one page, with its sections numbered the way a spec numbers
  them and each lexicon's name linked to its page. While the docs are being written, it and
  its lexicons are the place to read what the standard is, so the running head lists it
  first. Each of its draft lexicons has a page under `/proposal/lexicons/`, made by the same
  component as the published schemas', which says where the proposal names it and links to
  the reference host's schema of the same name. Its pages sit in the docs' frame, with their
  own contents down the left: the text, then the lexicons by kind, in the order of the
  proposal's own tables. What the site does to the text, and what's still open, is in
  `docs/proposal.md`.
- **The docs** (`/docs/`), adapted from [docs.opensocial.fyi](https://docs.opensocial.fyi),
  which Chad Miller wrote. Each page says where it came from and credits him. They were
  checked against the proposal and the schemas published on 2026-11-13, and the stale lines
  the old site had (the alpha pin, "runs in production" and others) are fixed. Two pages are
  new: What travels between apps (`/docs/what-travels/`), which every other page can point
  to so none of them has to overclaim, and Quick start with an AI agent
  (`/docs/quick-start/`), below.
- **Section numbers** in the docs, the way a spec numbers its sections: the part, then the
  page (Spaces, the first page of the second part, is 2.1), then the page's own sections
  (2.1.1). They come from the order in `src/content/docs.ts` and show in the contents, each
  page's title and section headings, On this page, the links under each page and llms.txt.
- **On paper**: a docs page printed or saved as a PDF is the article alone, ink on white
  whatever the screen was set to, with each link's address written after it, the page's
  own address at the end and the sheets numbered where the browser can. The print rules
  sit at the end of `site.css`, `head.module.css`, `foot.module.css`, `docs.module.css`
  and `prose.module.css`.
- **The works-with badge** (`/docs/build/badge/`): a badge an app's site can show, long
  with the name or short, by day or night, and the HTML to show it with. The files are
  SVGs in `public/badge/`, drawn with the words as outlines by `scripts/badge.py` from the
  share picture's fonts, and committed. They spell out the site's name, so the build stops
  if the name in `src/lib/site.ts` changes until they're drawn again (`src/lib/badge.ts`).
  A draft: nobody checks yet whether an app that shows it works with groups.
- **The lexicon reference** (`/reference/lexicons/`): a page per published schema, now the
  standard's records, spaces and methods and the host's extensions (see `docs/lexicons.md`).
  It's part of the docs: the head and the landing page link to Docs, and the lexicons are in
  the docs' contents. Each page links to the proposal's draft of the same name, where there
  is one.
- **The agent quick start**: a short Markdown prompt that one tap copies, for someone to
  paste into whatever AI app they use. It says what the standard is, points the agent at
  the pages it needs and tells it what to ask first. The one the site copies is for adding
  groups to an app. The landing page has it under Read the spec in Get started, and the
  spec's page has it under the facts about its copy
  (`QuickStart.tsx` in `src/components/prompt/`), and the running head has it in the menu on
  a phone, on every page. The quick start page (`/docs/quick-start/`) shows it in full and says what the agent
  reads. The prompts are in `src/content/prompts.ts`; what's still open is in
  `docs/building-with-agents.md`.
- **The running head** has Spec, Projects and Discuss, which goes to the community
  standards working group's category on the atmosphere community forum. The foot links
  there too. After them, on a wide screen, come Get started and the day and night switch.
  All of them are buttons of one height, the same distance apart: Get started filled with
  signal mustard, the only thing in the head in it, and the rest ruled in a muted ink that
  turns full under the pointer and on the section you're in. On the landing page Get
  started scrolls down to its part; from any other page it opens the landing page there
  (`GET_STARTED` in `src/lib/nav.ts`). On a phone the menu has the agent quick start
  instead.
- **The projects directory** (`/projects/`). The projects listed are placeholders until the
  team picks them. The same list shows in three other places: a few of them on the landing
  page under Get started, each a picture standing on the horizon; a line of their names in
  the foot, with a link to all of them; and on each lexicon's page, the
  projects that use that schema and what each does with it, with a card down the right.
  Until the team adds screenshots, each project's picture is drawn
  (`src/components/projects/Screen.tsx`). What Grain and the reference host do with each
  schema is taken from the docs.
- **`/llms.txt` and `/llms-full.txt`**: the proposal and the docs as one Markdown file, and
  with every schema, published and drafted, generated from the same sources as the pages
  (`src/lib/llms.ts`).

- **Search** over the docs, the lexicon reference and the proposal's pages, at the head of
  the docs' contents.
  [Pagefind](https://pagefind.app) builds the index from the finished pages after
  `next build` (`scripts/postbuild.mjs`), and the browser reads it, so it needs no server.
  It isn't there under `pnpm dev`; use `pnpm build && pnpm preview` to try it.
- **What a shared link looks like**: the icon (`src/app/icon.svg`, the mark), the
  home-screen icon (`src/app/apple-icon.png`) and the share picture, at `/share.png`. The
  picture is drawn at build time from the copy it repeats, so it can't fall out of step with
  the site: the name, the landing page's headline once the group is set free (`OPENING` in
  `src/components/landing/copy.ts`) and the line under the name in the foot (`site.about`), on a
  band of sky over a strip of field. Its alt text is made from the same words
  (`src/lib/share.ts`). Each line is fitted to its space using the fonts' own character
  widths, and the build stops, saying which line, if one can't fit or uses a character the
  fonts don't have. Its type is Roboto Flex fixed at three settings, since the renderer can't
  move a variable font's axes; the files are in `assets/share/`, made by
  `scripts/share-fonts.py`, which only needs running again if the picture's type changes.
  The layout is in `src/app/share.png/route.tsx`. It's a route there, not Next's
  `opengraph-image` convention, because that writes a file with no extension, which static
  hosts can't serve as a picture.

All the copy is a draft for Dame to rewrite.

## The landing page

Liftoff is the landing page, picked from seven explorations for it. It joined two of them,
Breakout and Orbit. The explorations were kept in the repo until 2026-11-30 (see Status), and
the notes on them here went with them.

Liftoff (`/`, `src/components/landing/`) is Breakout and Orbit as one page.
From Breakout it takes the poster: FriendCorp's box with sky and field behind
it, one big statement to a screen, the grid, the type that moves along its width and weight,
and the two doors. From Orbit it takes its opening, which plays on its own, and who is in the
picture.

Only the opening plays on its own: one screen in two parts, the group shut in the box and
then set free (`Liftoff.tsx`). It plays once and stays on the sky. Below it the page scrolls
like any other, with nothing taking over the scroll: the four parts after the opening are
sections in the page's ordinary flow, a screen each (`Parts.tsx`). Each of the first three
plays once when most of it has scrolled into view, keeps moving for as long as the part was
on screen when the whole page played as a set of stories, then slows to a stop (except
"Sociable, durable, and portable.", whose cloud keeps hovering in place while it's on screen, and "Surf the
web, together.", where the cloud keeps bobbing and the dots keep running along its lines). Its clock
only runs while it's on screen, so it waits for anyone who scrolls away part way through, and
a part that's already on screen or above it when the page loads is shown played. The
opening's bottom corner, as far up from the bottom as the margin is in from the sides, holds
two ways in and a way down the page. The ways in are Read the spec and a small button
that copies the agent quick start (`START` in `landing/copy.ts`), so someone who doesn't need
the pitch can start without scrolling to Get started. On phones narrower than 360px the
copy button says just Prompt beside its icon, so the row fits. Until 2026-11-25 the row also
had Next, which burst the box straight away, after the burst Rewind, which shut the group back
in and played the opening again, and Pause, which stopped the whole picture. Dame swapped Next
and Rewind for the ways in, and then took Pause off. So that nothing keeps moving with no way
to stop it, the clouds come to rest a few seconds after the burst: they rise, drift a little
and slow to a stop, and the picture stops being drawn (`SETTLE` in `landing/Liftoff.tsx`). A
mouse over the picture still leans their sheets toward it. The box itself is on screen for
4.8 seconds before it bursts (6.5 until Dame had it cut under 5 on 2026-11-25), with
everything done to it brought closer together to fit.

The first time a browser comes to the page it opens on the box. Once it has seen the box burst
it's remembered in localStorage (`landing/seen.ts`), and every visit after that opens on the
sky and the field, with the box already gone and the clouds rising out of where it was. The
root layout's inline script reads it before the first paint, so the shut box never shows
for a moment first. This is switched off for now, while
the site is being worked on, so every visit opens on the box: `REMEMBER` in `landing/seen.ts`
turns it back on. A reader who has asked for less motion (see Motion, under How it's put
together) always gets the opening that way, with nothing moving: the group already out on
the sky, under "Owned by their people, not by their apps.".

For a while there was a switch in the head to try the opening scrolled through instead,
Autoplay or Scroll. Autoplay was kept, and the switch is gone.

The groups are in it, as clouds drawn on a canvas (`clouds.ts`): all of them on one over the
opening, and the book club alone on one over each of the parts after it. Nobody is drawn one by one. Each cloud is three
sheets of cut paper standing on one base: the back sheet is the group's members, the middle
one its roles, and the front one, with a ringed dot on it, its account. A bigger group is a
bigger cloud.

First they're shut in the box with the word, out of sight. Liftoff's box is its own (`Box.tsx`,
run by `pressure.ts`), and where Breakout's is opened, this one bursts. While the first part
plays, FriendCorp makes the box worse: a line of small print comes up in its floor, then a
notice is stuck over it, and so on, sooner each time. The word has less room with each one, so
it puts on weight and swells a notch, and the box swells with it. The frame is one drawing,
not four walls, so all four sides bow out together. In between, the pressure boils: the box
rumbles, never the same way twice, and a side bulges here or there for a moment, more often
and harder as the pressure builds. A small box, as on a phone or a tablet,
hasn't the room for all of it: its floor shows only the newest lines, one or two on a phone,
each new one pushing the oldest out under it, and the notices go round the edges of the box, so
the word can still be read (`edge` in `landing/copy.ts`). When the first part is over, the frame
cracks, holds still for an instant and bursts into ten pieces, which are thrown off the screen
with the small print and the notices. The sky and the field open out from the horizon in the
same moment, which is where the page goes from black and white to color, and the word runs out
to its full width. Then the clouds rise out of where the box was, one after another, in their
groups' own colors, and float in the sky, each with its name under it (seven of them on a wide
screen, five on a phone). All of it is worked out from one clock, so a return visit starts
the clock just after the burst.

In the parts after that Overdue Book Club carries on alone, coming down into its place as each
one comes into view: held still
under "Sociable, durable, and portable.", on the field so it doesn't run on from the paper of the part
before it, with a note on each thing its account holds pointing at the
sheet that stands for it, and a dashed line round the cloud for its rules. There it hovers
slowly in place while the names of the notes stay put, and the dashed line creeps round it.
Each name is a button: pointing at a name or at the part of the cloud it names picks that part
out (its sheet darkens and swells, the rest fade back), and picking it opens a card on it,
with what it is, how it looks in the book club and a link to the docs page on it. The cards'
wording is in `landing/copy.ts` (`HOLDS`). On a phone the card comes up along the bottom and
the cloud moves up to make room. In the next part, "Change hosts. Keep everyone.", on paper
between the field before it and the sky after it, it moves to another host, as in Orbit's
fourth chapter. Two made-up hosts' plots of
ground stand on one line. The cloud stands at the far end of the first while two notices like
FriendCorp's are slapped on the near end, one after the other, saying why a group would leave:
prices going up, and closing in March. Then it lifts off, goes up before it goes across, and
lands in the middle of the second with a little hop, its shadow on the ground under it. The
notices stay behind. Further off, in the room over the two, are six more hosts' plots without
names, each with another of the opening's groups on it, smaller, paler and higher up the
further away it is (`FAR` in `Parts.tsx` and in `clouds.ts`). They come up out of the paper
as the part begins, and the book club flies in front of them. The statement comes in a line at a time, the first as the group leaves
and the second as it lands. In the fifth it rides along the band of app names in "Surf the
web, together." Once the ride is over, a mouse over the part draws the cloud along the band
until it's under the mouse, where it stays when the mouse goes; on a phone it stays at the
end of its ride. A sheet swells a little as its note
comes on, and all three as the cloud lands. A cloud is drawn by what's behind it: ink on
paper, its group's color on the opening's sky, and paper on the sky and the field of the
later parts. The controls in the opening go from ink to paper as the sky and the field open
out under them.

The order of those parts goes from the group to the apps: what its account holds, that it can
change hosts, and that it shows up in every app. Their colors take turns with paper and ink,
so no two colors meet: the field, paper, the sky, paper, ink, and then Get started's paper and
field. Then come two parts for the two ways in, each of which began on a page of its own.
They're a pair: one group in every app, and then one person's groups coming into one app.
First, after "Surf the web, together.", which it shows, "Same group, every app."
(`EveryApp.tsx`), for community organizers, on paper, without the field behind the phone: on a wide screen the title, the lede
and the apps, as a list,
at the left, and the phone at the right between its labels, as tall as the screen has room
for. On a narrower screen the words go over the phone and the part grows to hold them, and the
phone is as tall as the screen has room for on its own, so it's whole once it's scrolled to.
Its title, group and lines are in `EVERY` (`landing/copy.ts`), and under the title it says
just "No more starting over." in place of the organizers' page's lede. That line
headed the part after it until 2026-11-25, when Dame gave that part "Sociable, durable, and
portable." and its own note (`LASTING_WORDS` in `landing/copy.ts`). Then the
part for app makers (`Bring.tsx`), which opened their page: "Let your users bring
their squad with them." and its lede at the left, and at the right a picture of Nia
signing in and her groups coming into an app (`Squad.tsx`). It's on ink, where its page had
it on the sky, and the doors' band of ink carries it on. It's at least a screen tall, growing where it needs to, as on a phone, where the words stand
over the picture. Both wait until most of the part is in view: the title lets its breath out
and the picture plays, once. The title and lede are in `BRING` (`landing/copy.ts`).
The last part is Get started, on paper (`Ways` in `Parts.tsx`, words in `WAYS` in
`landing/copy.ts`). Read the spec leads, a card on the field in half the width, which goes to
the spec. Under it, as wide, is the agent quick start as it is in the phone menu: Build with
your agent over "A prompt to paste into any AI app", on signal mustard, turning to ink once
it has copied. Until 2026-11-25 the quick start was a card of its own on the sky, beside the
spec's; before 2026-11-24 the two were doors the height of the screen in giant type.

Under Get started come the projects, on the deeper paper so they stand apart from the paper
above and the foot's ink below, and then the site's foot, the same as on every other page
(Breakout's ending until 2026-11-25). The section that showed the same group in one app after
another used to sit between them. It moved to the organizers' page, was drawn again there as a
phone, and came back to the landing page before the part for app makers (see above).

A cloud's sheets aren't stuck together. The two in front sway a little, trail behind when
the cloud moves and lean toward a mouse over the picture, and each sheet gets a touch bigger
and smaller in its own time, so a cloud has some depth to it.

All of Liftoff's wording is in `landing/copy.ts`, and all of it is a draft. Some of it began
elsewhere: its first two parts say what Orbit's first two chapters said, its statements and the
names on the box are Breakout's, and the two parts for the ways in are their pages'. The line
under the second part names atproto, so the page says what the network is where the group is
first set free and not only at the end. It also uses Breakout's frame and typeface
(`Frame.tsx`, `frame.module.css`), and Orbit's groups (`groups.ts`). On a phone each door's name
wraps a piece to a line ("Agent" over "quick start", "Read the" over "docs"), and a sign in
its corner stands in for what it does (an arrow for the docs, the copy icon for the quick
start, a check once it has copied), with its line over its name. On a touch screen
that line is always showing, so the page measures whether each door has the room for it, and
where one hasn't, both doors are down to their names. On a short phone the sentence under each
statement gives way too, so the picture keeps its room. With reduced motion nothing plays by
itself and nothing moves: the opening is the box at its worst, with all its small print and
notices on it, until Next shows the group out, and each part after it is shown played and
still. Without scripts the opening shows the group already out, and the parts after it their
type, without the clouds.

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
  layout.tsx                fonts, theme and motion scripts
  globals.css               base rules every page shares, and fallback tokens
  site.css                  the site's tokens and type
  page.tsx                  the home page: the landing page, Liftoff
  (site)/                   the site's own pages, with the running head and the foot:
    projects/               the directory
    proposal/               the proposal and its draft lexicons, from proposal/
    docs/                   the docs, in MDX
    reference/lexicons/     the lexicon reference, generated from lexicons/
  llms.txt/, llms-full.txt/ the proposal and the docs as plain Markdown, for agents
  not-found.tsx, robots.ts, sitemap.ts
src/components/
  site/                     running head, foot, mark, theme toggle, the frame pages sit in
  prompt/                   the agent quick start: the button that copies a prompt, and a
                            prompt shown in full for the quick start page
  docs/                     the docs' frame: contents, on this page, notes, prose styles
  proposal/                 the proposal's text, its contents and its frame
  landing/                  the landing page, Liftoff, and everything only it uses
  projects/                 a project's picture: its screenshot, or a drawing until there is one
  cloud/                    a group drawn as Liftoff's cloud, standing still, in SVG
  LexiconDoc.tsx            one schema as a reference page, published or drafted
src/content/                the docs' order, projects, example groups, the made-up apps
                            and the agent quick start's prompts
src/lib/site.ts             site name, URL, and whether search engines may index it
src/lib/fonts.ts            Roboto Flex and Roboto Mono
src/lib/lexicons.ts         loads the schemas for the reference pages
src/lib/proposal.ts         reads the proposal's copy: its text, as one page, and its drafts
src/lib/llms.ts             makes llms.txt and llms-full.txt from the proposal and the docs
src/lib/share.ts            the share picture's words, from the copy, and how they fit
src/lib/badge.ts            the works-with badge's files and the HTML to show one
src/mdx-components.tsx      components every MDX page gets
lexicons.json, lexicons/    pinned lexicon schemas (see docs/lexicons.md)
scripts/lexicons.mjs        fetches them from the network
proposal/                   a copy of the proposal's repository at one commit (see docs/proposal.md)
scripts/proposal.mjs        copies it from tangled
assets/share/               the share picture's fonts (scripts/share-fonts.py makes them)
public/badge/               the works-with badge (scripts/badge.py draws it)
docs/                       notes for people working on the site
```

Any `page.mdx` under `src/app/` is a page. Export `metadata` from it to set the title. A
docs page also goes in `src/content/docs.ts`, which orders the sidebar, the links under
each page and llms.txt, numbers the pages, and says which old page it was adapted from.
A page's sections are numbered from its `##` headings, so they don't carry numbers of
their own. MDX pages get these components: `<Note title="...">` for asides;
`<AgentPrompt name="...">`, which shows one of the agent quick start's prompts with a
button that copies it (llms.txt writes it out as a code block); and `<Badges />` and
`<BadgeHtml />`, the works-with badges and the HTML for one. Code is highlighted at build time by Shiki, in a day and a night theme.

The look is Liftoff's, carried through: paper and ink, the sky and the field as flat colors,
signal mustard for the one thing that matters on a screen, the twelve columns drawn as thin
rules behind everything, and a running head ruled off underneath. On the landing page the
rules are drawn on each part's own color, like lines on paper, so the type, the pictures and
the cards sit on top of them (`--lines` in `liftoff.module.css`); until 2026-11-25 they were
one layer over the whole page. The mustard is a fill, with
ink on it; type and small marks straight on the day paper use a deeper mustard
(`--signal-deep`), since the mustard itself is too light to read there. One typeface, Roboto
Flex, does everything by moving along its width and weight, with Roboto Mono for code
only. Both are loaded with `next/font` (`src/lib/fonts.ts`), which downloads them at build
time and serves them from the site. The giant words (each door's name, the name in the
foot) are sized to fill the width from their measured width in em, at optical size 144.

The tokens are in `src/app/site.css`, on `.site`, the wrapper every one of the site's own
pages sits in (`src/components/site/SiteFrame.tsx`), because `src/app/globals.css` sets some of
the same names on `:root` as fallbacks. Day is the default, whatever
the system is set to. A switch in the running head (in the menu, on a phone) turns it to night:
the paper turns to the night sky and the ink to paper. Liftoff has the same night: its tokens are in
`src/components/landing/liftoff.module.css`, and its clouds, which are drawn on a
canvas, are told the hour (`setNight` in `clouds.ts`).

### Motion

Off the landing page the site moves in a few small ways, each taken from the landing page's
story. All of them, and the landing page, stand still when the reader has asked for less
motion, and none needs a server.

A reader asks with their browser's or their system's setting (`prefers-reduced-motion`).
There's no switch for it on the site for now; for a while there was one beside day and night.
A script in `<head>` marks `<html>` with `data-motion`, `reduce` or `full`, from that setting
before the first paint, and the styles and scripts go by the mark rather than the media
query, so one place decides and a switch could come back without touching them
(`src/lib/motion.ts`). If the setting changes while a page is open, the landing page sets its
pictures up again, still or moving, at the part they were on. Without scripts there's no
mark, and `globals.css` falls back on the media query, holding every animation and transition
still.

- **The mark** (`src/components/site/mark.module.css`): the cloud's three sheets rise into
  place one after another as a page arrives, and lift apart a little when you point at the
  name.
- **Titles** (`src/components/motion/Breath.tsx`, `.breath` in `src/app/site.css`): a page's
  title arrives narrow and opens to its width, a word at a time, without moving any line.
- **Between parts of the site** (`src/components/motion/Horizon.tsx`): the sky opens up and
  the field opens down over the page, and close on the new one. Not within the docs.
- **Within the docs** (`src/components/motion/RollingNumber.tsx`, `DocArticle.tsx` and
  `DocTitle.tsx` in `src/components/docs/`): moving from one page to another, the title's
  number rolls to the new one like a counter, up going on through the docs and down going
  back, and so does the number in the folded contents on a narrow screen. The rest of the
  page rises in a moment behind the title, and its list of sections fades in. A page loaded
  fresh, or reached from another part of the site, is just there.
- **Day and night** (`turn` in `src/components/site/ThemeToggle.tsx`): the new theme opens
  out in a circle from the switch, where the browser has view transitions.
- **The foot** (`src/components/site/Foot.tsx`): it ends under open sky, as the landing
  page's opening does. The name stands on the horizon, the first five groups from the landing
  page drift across the sky over it (drawn by `src/components/cloud/Cloud.tsx`), and the
  field under it holds the address, a press sheet's color bar of the site's colors and a
  registration mark, and the way back up.
- **The grid** (`src/components/motion/GridLight.tsx`): the column rules nearest the mouse
  darken a little.
- **The rule under the head** (`ReadingRule` in `src/components/site/Head.tsx`): on the
  proposal, the docs and the lexicon reference it fills as the page is read.
- **The page for a missing address** (`src/app/not-found.tsx`): the box with its lid up,
  and the group out over it.

Copy for the docs' order and the projects directory is in `src/content/`, and the landing
page's is in `src/components/landing/copy.ts`.

## Hosting

Vercel for now, built so it can move to Cloudflare or another static host without
changes. Search engines are kept out unless `SITE_INDEXABLE=true`. Details, and what the
static build rules out, in [docs/hosting.md](docs/hosting.md).

## Lexicons

The reference pages are generated from the published `fyi.opensocial.*` schemas, shown
under the site's own `org.atmospheregroups.*` names. To add one:

```sh
pnpm lexicons add fyi.opensocial.invite
```

How that works, and what it found, in [docs/lexicons.md](docs/lexicons.md).

## The proposal

The proposal's pages read a copy of its repository in `proposal/`. To bring it up to date:

```sh
pnpm proposal update
```

What the site changes in it, and what to check after, in [docs/proposal.md](docs/proposal.md).

## Background

The build brief, the site plan and an inventory of the old site's content are in Dame's
private lab repo, `dame-is/atmospheric-groups-lab`, under `project/`. Much of the content
to come is reused from [docs.opensocial.fyi](https://docs.opensocial.fyi), written by Chad
Miller.

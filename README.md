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
- **The pitch:** a landing page, and pages for specific audiences that show what groups
  can be and why they'd want one. For the launch it's the landing page alone, and the
  audience pages are kept back (see Status)
- **Projects:** a curated directory of apps and projects that use the standard, as
  examples for anyone who wants to get involved

## Status

A first pass at the whole site in Liftoff's look. Liftoff, the landing page direction that was
picked (see below), is the home page at `/`. Its last part, Get started, leads with Read the
spec, with the agent quick start under it, drawn as it is in the phone menu. Just before it, two
parts bring in pieces of the pages for the two ways in, since those pages are kept back: the
organizers' "Same group, every app." and the app makers' opening. Behind it:

- **Two ways in, kept back from the launch.** The launch leans on the landing page, so the
  pages for each way in aren't linked from anywhere, are marked noindex and are left out of
  the launch build (`docs/hosting.md`). They're still in the repo and in every preview build,
  for when they come back. There's one page each, at short addresses at the top of the site:
  app makers (`/makers/`) and community organizers (`/organizers/`), with friends and family
  (`/friends/`) alongside. They used to sit under `/for/`, and those
  addresses send people on to the new ones (`src/app/for/`). Each opens
  in its door's color, with the door's name across the top, and follows one made-up group,
  drawn as a cloud the way Liftoff draws them. App makers' is the exception at the top: no
  name across it, and a picture of its own (`src/components/audience/Squad.tsx`), an app
  that opens empty until Nia signs in and her groups come into it. The landing page shows
  that opening too, title, lede and picture, before its doors. What you get comes
  straight after it there, before the story. Community organizers' follows its story with
  "Same group, every app." (`src/components/audience/EveryApp.tsx`), which the landing page
  shows too: a phone on the field, with five made-up apps wiping across its screen one
  after another behind a line of the signal mustard. Each has its own name, mark, colors and
  layout (an events app, a photos app, a book tracker, a chat app and a fitness tracker,
  drawn in `apps.tsx` and listed in `src/content/demo-apps.ts`), and Matchbox Coffee Shop's
  row (its picture, name and regulars) is drawn in the same place in every one, so it's the
  one thing on the screen that doesn't move. Labels beside the phone point at the group and
  name the app. It plays while it's in view, with a bar under each app's name, like
  Liftoff's sections. The apps' names are placeholders that haven't been checked against
  real apps yet, and since the landing page shows them, they need checking before launch.
  Between the hero and the doors at the bottom, the parts take turns on
  paper and on ink, so no two in a row share a color; "Same group, every app." is always on
  paper, and the turns are counted from it. A part on ink swaps the paper and ink tokens
  (`.on-ink` in `src/app/site.css`), so by night it's the light one.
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
  reads. The organizers' page has a prompt of its own beside its Getting started. The
  prompts are in `src/content/prompts.ts`; what's still open is in
  `docs/building-with-agents.md`.
- **The running head** has Proposal, Docs, Projects and Discuss, which goes to the community
  standards working group's category on the atmosphere community forum. The foot links
  there too. After them, on a wide screen, is Get started, the one button in the head in
  signal mustard. On the landing page it scrolls down to Get started; from any other page
  it opens the landing page there (`GET_STARTED` in `src/lib/nav.ts`). On a phone the menu
  has the agent quick start instead.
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
  the site: the name, the landing page's headline once the group is set free (Orbit's second
  chapter, in `orbit/data.ts`) and the line under the name in the foot (`site.about`), on a
  band of sky over a strip of field. Its alt text is made from the same words
  (`src/lib/share.ts`). Each line is fitted to its space using the fonts' own character
  widths, and the build stops, saying which line, if one can't fit or uses a character the
  fonts don't have. Its type is Roboto Flex fixed at three settings, since the renderer can't
  move a variable font's axes; the files are in `assets/share/`, made by
  `scripts/share-fonts.py`, which only needs running again if the picture's type changes.
  The layout is in `src/app/share.png/route.tsx`. It's a route there, not Next's
  `opengraph-image` convention, because that writes a file with no extension, which static
  hosts can't serve as a picture.

- **The cloud maker** (`/cloud/`): one of the site's clouds on a square stage, with its shape
  and colors to change, for whoever finds it. On a wide screen the title and the controls
  are beside the stage, not over it, so the whole square is on screen from the start; on a
  narrow one the title comes first and the stage stays under the head while the controls
  scroll. Nothing links to it, it's marked noindex and left
  out of the sitemap, and the launch build leaves it out until Dame has looked it over
  (`docs/hosting.md`). The cloud starts as the book club's, and its shape comes from the
  same code as Liftoff's clouds (`lobesFor` and `sheetsFor` in
  `src/components/directions/liftoff/clouds.ts`, which now take a number of plumes, two to
  eight, and a list of sheets), so nothing it makes is off the site's style. It can have one
  to six layers. It moves the way Liftoff's clouds do, breathing, swaying and leaning toward
  a mouse, and goes from one shape to the next on springs: a new plume buds from its
  neighbor and a new layer comes up from the base (`src/components/cloud/maker/engine.ts`).
  Colors are one front color and a rule for the layers behind it: monochromatic, which is
  how the site's own clouds fade toward paper white, or analogous, complementary, split
  complementary, triadic or tetradic, with hues turned in OKLCH so they keep the front
  color's lightness (`palette.ts`, `color.ts`). Any layer can be set by hand, and there are
  ready-made palettes, the first six of them the site's own colors. What's behind it is one
  of the site's flat colors (the sky, with or without the strip of field along the bottom,
  the field, paper, mustard or ink) or any color of the reader's own, with the grid's rules
  over it or not. The stage is a square, a whole number of the page's columns wide, as many
  as fit in the height of the screen, so it's always all in view, its rules land on the
  page's and the grid runs through it. The rules are ink a tenth of the way on, as Liftoff
  rules its own colors, or paper white on a ground too dark for ink. There can be up to
  eight more clouds in the distance behind it (`far.ts`), on a canvas of their own: the
  further off one is, the smaller it's drawn, the lower it stands and the further it's gone
  off into what's behind it, as Liftoff draws the groups on hosts further off on moving
  day. How many, how far off and how faded are the reader's to set, and so is their color:
  the cloud's own, paper white, or one of the site's colors each. They drift across, the
  nearer ones faster, and Move them around gives them new places. They can be kept clear of
  the cloud, and are to start with: then they stand only in the sky over it and under it,
  no nearer than the room asked for, so they still drift the whole way across and never
  pass behind it. One too tall for the sky that's left is made smaller, so the room holds. The picture can be framed: zoomed in up to four times, and moved in its
  square, by sliders or by dragging it with a mouse or a pen (a finger on the stage scrolls
  the page). The cloud, the clouds in the distance and the strip of field move with it; the
  ground is flat and the sky goes on for ever either way, so there's no edge to run off;
  the grid's rules stay where they are, since they're the page's. A cloud saves as an SVG
  or a PNG (`save.ts`): the whole picture as the stage has it, framed the same way, a square 1600 by 1600 with
  as many columns ruled as the stage has and the clouds in the distance where they are, or
  the cloud on its own with nothing behind it. Its account is a hole through it either way. Its own movement goes on for as long as it's on
  screen, so the stage has a Pause, which stops it where it is; a paused cloud still changes
  shape when it's asked to. With reduced motion it holds still and changes at once. The words and the ready-made palettes are in `src/content/cloud-maker.ts`, all
  drafts.

All the copy is a draft for Dame to rewrite. The first pass at a landing page is at
`/first-pass/`, with the header and footer it had, and the other directions are at
`/directions/`; both are kept for reference, and left out of the launch build (`docs/hosting.md`).

## Design directions

Seven explorations for the landing page live at `/directions/`, each in its own folder under
`src/app/directions/` and `src/components/directions/`. Liftoff was picked, so it's the landing
page at `/` too; the rest are kept for reference. Each used to have a switcher pinned to its
bottom (`src/components/directions/DirectionsBar.tsx`). It's hidden now: the directions' layout
(`src/app/directions/layout.tsx`) doesn't render it, and the list at `/directions/` is the way
between them. What follows says how it works, for when it comes back. The top picks come first: Breakout, Orbit, Liftoff and Flight. Liftoff is Breakout
and Orbit as one page, so it sits after the two it's made from, and its label is 1+2 where
the others have a number. Thread, Commons and Daylight
follow, set back a step: on the switcher a rule comes before them and they're dimmer, with
outlined numbers, until you're on one; on the list they're a smaller list under the picks.
Both read `src/components/directions/list.ts`, where `pick` says which is which. Flight's folder
and address are still `live`, from its first name, until its name is settled. Orbit plays on
its own like a set of stories; the first Orbit, where scrolling moves the story along, is
kept at `/directions/orbit-scroll/`, off the switcher and the list. On a phone, where the
text sits under the picture, each chapter's picture fits in the room above its own text, and
opening Start here sets the text aside so the two ways in have the screen. Thread is a
group chat that plays on its own; you scroll back through it like any chat. Its story is a
club that can't take its member list or photos out of FriendCorp, so it starts over, for the
last time, as a group with an account of its own. The reader only
watches: the ways further into the site are links the members share with each other, the
standard pinned to the chat and, last, a page for each audience (`src/content/audiences.ts`).
Where a chat app has a box to write in, Thread has a guide, the page's own line to the
reader: Pause, how far along the chat is and Skip while it plays, then what to do next and
Replay once it's over. At the end the conversation dims behind the three pages, so they're
what's left to look at; scrolling back up brings it back. On a phone the chat is set a size
smaller than on a desktop.
They're sketches with placeholder copy, kept out of the sitemap and marked noindex. The list
at `/directions/` (`src/components/directions/DirectionsIndex.tsx`) has the directions' labels
and names, and Breakout's two versions, and nothing else. It was the home page until Liftoff
was picked. Nothing links to it now, and it's marked noindex too; it and the first pass are
reached by their addresses.

Breakout comes in two versions, Scroll and Autoplay, and both are on the switcher and the
list. On the switcher Breakout is one pill with a button for each version, and the one you're
on is the bright one; on a phone the two buttons stand in for its name while you're on it.
In Scroll (`/directions/breakout/`), scrolling does the work: each statement is held in place
while you scroll through it, and one of them travels sideways as you go down. Autoplay
(`/directions/breakout-plays/`) is the same poster without that. The page scrolls like any
other page and is six screens long, where Scroll is fourteen. The box opens by itself a few
seconds after the page loads, and a button beside it puts the group back in and lets it out
again. Each statement after that plays once, on a clock, and then holds still. It waits until
four fifths of its type is on screen, so a short swipe on a phone doesn't play it before it
has arrived. On a short screen, such as a phone on its side, the statements keep a size worth
reading and the page gets longer, and the opening's caption and buttons follow the box
instead of sitting in the corners. With reduced motion, or without scripts, nothing plays and
every statement is shown finished; with reduced motion the button still switches the box,
without moving anything.
Both versions are built from the same parts in
`src/components/directions/breakout/`; `useScene.ts` moves a scene either by the scroll
position or by the clock. They share their wording too (`copy.ts`), so a line changed for one
changes in the other. The second statement is the one each lays out its own way, and a change
to its length means fitting both again (`Anywhere` and `AnywherePlays` in `Statements.tsx`).

Breakout and Orbit offer two ways in, app makers first and then community organizers
(`WAYS_IN` in `src/content/audiences.ts`). Liftoff used to as well, and now has two other
doors in their place (below). In Breakout they are two doors, one over the other: app makers
on the sky and community organizers on the field, so the pair makes the same horizon the
group stands on once it's out of the box. Both words are set at one size. "App makers" opens
out to fill its field when you point at it; "Community organizers" is nearly the width of
its field already. In Orbit, Start here opens onto the
two, Your app leads to app makers' page and every group to community organizers'; in the
first Orbit, app makers' door is hung with the apps and community organizers' with the
groups. The friends and family page is still in `AUDIENCES`, and the first pass, Flight,
Thread, Commons and Daylight still offer all three.

Liftoff (`/`, and `/directions/liftoff/` among the directions;
`src/components/directions/liftoff/`) is Breakout and Orbit as one page. It's the landing page.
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
that copies the agent quick start (`START` in `liftoff/copy.ts`), so someone who doesn't need
the pitch can start without scrolling to Get started. On phones narrower than 360px the
copy button says just Prompt beside its icon, so the row fits. Until 2026-11-25 the row also
had Next, which burst the box straight away, after the burst Rewind, which shut the group back
in and played the opening again, and Pause, which stopped the whole picture. Dame swapped Next
and Rewind for the ways in, and then took Pause off. So that nothing keeps moving with no way
to stop it, the clouds come to rest a few seconds after the burst: they rise, drift a little
and slow to a stop, and the picture stops being drawn (`SETTLE` in `liftoff/Liftoff.tsx`). A
mouse over the picture still leans their sheets toward it. The box itself is on screen for
4.8 seconds before it bursts (6.5 until Dame had it cut under 5 on 2026-11-25), with
everything done to it brought closer together to fit.

The first time a browser comes to the page it opens on the box. Once it has seen the box burst
it's remembered in localStorage (`liftoff/seen.ts`), and every visit after that opens on the
sky and the field, with the box already gone and the clouds rising out of where it was. The
root layout's inline script reads it before the first paint, so the shut box never shows
for a moment first. This is switched off for now, while
the site is being worked on, so every visit opens on the box: `REMEMBER` in `liftoff/seen.ts`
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
the word can still be read (`edge` in `liftoff/copy.ts`). When the first part is over, the frame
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
wording is in `liftoff/copy.ts` (`HOLDS`). On a phone the card comes up along the bottom and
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
field. Then come two parts for the two ways in,
each borrowed from its own page while those pages are kept back. They're a pair: one group in
every app, and then one person's groups coming into one app. First, after "Surf the web,
together.", which it shows, the organizers' "Same group, every app." (`EveryApp.tsx`, with
`part`), on paper, without the field behind the phone: on a wide screen the title, the lede
and the apps, as a list,
at the left, and the phone at the right between its labels, as tall as the screen has room
for. On a narrower screen the words go over the phone and the part grows to hold them, and the
phone is as tall as the screen has room for on its own, so it's whole once it's scrolled to.
Its title, group and apps are the organizers' page's (`EVERY` in `liftoff/copy.ts`), and
under the title it says just "No more starting over." in place of that page's lede. That line
headed the part after it until 2026-11-25, when Dame gave that part "Sociable, durable, and
portable." and its own note (`LASTING_WORDS` in `liftoff/copy.ts`). Then the
part for app makers (`Bring.tsx`), the opening of their page: "Let your users bring
their squad with them." and its lede at the left, and at the right the same picture of Nia
signing in and her groups coming into an app (`Squad.tsx`). It's on ink, where its page has
it on the sky, and the doors' band of ink carries it on. It's at least a screen tall, growing where it needs to, as on a phone, where the words stand
over the picture. Both wait until most of the part is in view: the title lets its breath out
and the picture plays, once. The title and lede are borrowed from the makers' page in
`src/content/audiences.ts` (`BRING` in `liftoff/copy.ts`), so a change there shows here too.
The last part is Get started, on paper (`Ways` in `Parts.tsx`, words in `WAYS` in
`liftoff/copy.ts`). Read the spec leads, a card on the field in half the width, which goes to
the spec. Under it, as wide, is the agent quick start as it is in the phone menu: Build with
your agent over "A prompt to paste into any AI app", on signal mustard, turning to ink once
it has copied. Until 2026-11-25 the quick start was a card of its own on the sky, beside the
spec's; before 2026-11-24 the two were doors the height of the screen in giant type.

Under Get started come the projects, on the deeper paper so they stand apart from the paper
above and the foot's ink below, and then the site's foot, the same as on every other page
(Breakout's ending until 2026-11-25). The section that showed the same group in one app after another used
to sit between them. It moved to the organizers' page, was drawn again there as a phone, and
is back on the landing page before the part for app makers (see above).

A cloud's sheets aren't stuck together. The two in front sway a little, trail behind when
the cloud moves and lean toward a mouse over the picture, and each sheet gets a touch bigger
and smaller in its own time, so a cloud has some depth to it.

Most of Liftoff's wording is borrowed. Its first two parts say what Orbit's first two chapters
say, and its statements are Breakout's, so a line changed in `breakout/copy.ts` or
`orbit/data.ts` changes here too. The line under the second part names atproto, so the page
says what the network is where the group is first set free and not only at the end. The
names on the box are Breakout's as well (`BOX` in
`breakout/copy.ts`). What Liftoff adds is what FriendCorp does to the box (the
lines of small print and the notices), the fourth part's statement, hosts and note, and the
doors' words, all in `liftoff/copy.ts` and all drafts. The two parts for the ways in are
their pages'. It
also uses Breakout's frame and typeface, and Orbit's groups. On a phone each door's name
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

The directions follow one made-up group, Overdue Book Club (`src/content/groups.ts` says
how to rename it). In Flight it has its own picture, a library book with a clock on it,
and when you switch apps it flies from where one app shows it to where the next one does
(`src/components/directions/live/flight.ts`). Flight's apps are each a plain stand-in
for a kind of app people already use (books, chat, events, a film diary, photos), with that
kind of app's usual top bar and layout, so the thing that stands out is the group carrying
across.

Once the group is set free, Flight plays on its own the way Orbit does: each app stays up for
a few seconds while a line under it in the switcher fills, then the group flies on to the
next, and it stops outside on the hill. Touching anything (the app, an arrow, the switcher, a
key) stops it where it is, so an app is never pulled away from someone using it, and the
button beside the guide line plays it again. With reduced motion it doesn't play by itself.
An arrow on either side of the screen goes to the app before and the app after, named by the
kind of app it is; on a phone the arrows sit either side of the switcher. While the tour plays
the guide line says what's on screen; once you take over it says what to try. Because the
apps look real, most of what's in them is only drawn, so a click on something that does
nothing lights up the things that do.

Flight's last world and Thread's sky open onto the hillside
(`src/components/directions/hillside/`): a 3D green hill under a deep blue sky with
fair-weather clouds, after the Windows XP wallpaper. The clouds drift, their shadows cross
the hill, gusts run through the grass and the view leans a little with the pointer; with
reduced motion it's a still picture. It sits out of focus behind the page so the words and
controls stand clear of it: it arrives sharp, then softens by `--hill-blur`, which each page
sets. Its clouds are drawn the way atmosphere.online draws its sky. It uses three.js, loaded only when a hillside is on the page, with a flat picture of the
same scene underneath for the moment before it's ready or where WebGL isn't available. A page
sets `--crest` to say where the hill meets the sky. In Thread the sky starts at dawn and
climbs into day when the group moves out.

Daylight is the landing page as a before and after. It is built on the four things the page
is there to say (groups set free, groups that can express themselves, groups owned and managed
by their people, groups that outlast their apps), and it shows each one next to the same group
on FriendCorp, as something to work by hand. It takes two things from Commons and makes them
the page: the line you drag between the same groups in a platform's template and out on their
own, and the same group seen in several apps at once.

The opening is one picture cut by a line you drag. Left of the line is indoors: a dim room,
and the group as one grey entry in FriendCorp. Right of it is the hillside, and the same group
in four apps. The title is set once in each light, in the same place, so the line passes
through it; it rests in the gap before "free.", measured from the page. Under that are six
groups in FriendCorp's one template against the same six outside. Each one outside has a home
of its own in the slot FriendCorp gives its grey card, so the line can pass through a card and
show both: its own typeface and colors, and the one thing that kind of group would put first
(a shelf and meeting dates, a shop sign, Saturday's route, a map of the garden beds, a line of
music, a list of what's in). They're in `src/components/directions/daylight/homes.tsx`. Then
the list of who runs the group, where you change a role or how people join and two apps
follow; and a row of bad days (the app is bought, fills with ads or shuts down, the host lets
the group down) that play out in both places. Indoors is dim and outside is in daylight all
the way down, and the page runs from the sky at the top to the field at the bottom. The line's
logic is in `src/components/directions/daylight/useCompare.ts`. Only the line itself drags
under a finger, so the page still scrolls.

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
  site.css                  the site's tokens and type (globals.css is the older pages')
  page.tsx                  the home page: the landing page, Liftoff
  (site)/                   the site's own pages, with the running head and the foot:
    makers/, organizers/, friends/
                            the audience pages, from src/content/audiences.ts, kept
                            back from the launch
    projects/               the directory
    proposal/               the proposal and its draft lexicons, from proposal/
    docs/                   the docs, in MDX
    reference/lexicons/     the lexicon reference, generated from lexicons/
  llms.txt/, llms-full.txt/ the proposal and the docs as plain Markdown, for agents
  for/[slug]/               the audience pages' old addresses, sending people on, also
                            kept back from the launch
  first-pass/               the first pass at a landing page, kept for reference
  directions/               the landing page directions, kept for reference
  not-found.tsx, robots.ts, sitemap.ts
src/components/
  site/                     running head, foot, mark, theme toggle, the frame pages sit in
  prompt/                   the agent quick start: the button that copies a prompt, and a
                            prompt shown in full for the quick start page
  docs/                     the docs' frame: contents, on this page, notes, prose styles
  proposal/                 the proposal's text, its contents and its frame
  audience/                 the audience page template
  projects/                 a project's picture: its screenshot, or a drawing until there is one
  cloud/                    a group drawn as Liftoff's cloud, standing still, in SVG
  LexiconDoc.tsx            one schema as a reference page, published or drafted
  landing/, sky/            the first pass's sections, header, footer and sky
src/content/                audiences, the docs' order, projects, example groups and the
                            agent quick start's prompts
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
pages sits in (`src/components/site/SiteFrame.tsx`), because the directions kept for
reference read some of the same names from `src/app/globals.css`. Day is the default, whatever
the system is set to. A switch in the running head (in the menu, on a phone) turns it to night:
the paper turns to the night sky and the ink to paper. Liftoff has the same night: its tokens are in
`src/components/directions/liftoff/liftoff.module.css`, and its clouds, which are drawn on a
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
still. The directions and the first pass, kept for reference, go by the media query alone.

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

Copy for the audience pages, the docs' order and the projects directory is in
`src/content/`.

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

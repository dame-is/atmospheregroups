# The landing page

The landing page, Liftoff, is the site's home page at `/`. `src/app/page.tsx` renders `Liftoff`
(`src/components/landing/Liftoff.tsx`) and hands it the site's foot and the spec's lexicons, which
it reads at build time. The page sits outside the `(site)` layout and brings its own running head
(`Head` in `Frame.tsx`), with the same links as every other page's.

It opens on one screen that plays by itself: a group shut in FriendCorp's app, and then set free
under open sky. Below that the page scrolls normally, with nothing taking over the scroll, through
six parts, a row of projects and the site's foot.

## Where things are

Everything is in `src/components/landing/` unless a path says otherwise.

- `Liftoff.tsx`: the page. The opening, its control, and `Below`, which renders the parts in order.
- `copy.ts`: all of the page's words, one export for each part (named below).
- `groups.ts`: the made-up groups that rise out of the box in the opening, which the slider and the
  groups round the book club use too. The groups the parts name one by one (the book club, the
  coffee shop, the run club and others) are in `src/content/groups.ts`, and the made-up apps in
  `src/content/demo-apps.ts`.
- `Box.tsx`, `box.module.css` and `pressure.ts`: FriendCorp's box, how the pressure builds in it
  and how it bursts.
- `clouds.ts`: the groups as clouds on a canvas.
- `Parts.tsx`: "Sociable, durable, and portable." (`Lasting`), Get started (`Ways`), and the clock
  and canvas for a part with a cloud in it (`Part` and `usePart`).
- `EveryApp.tsx` and `apps.tsx`: "Same group, every app." and the made-up apps' screens.
- `Itself.tsx` and `Looks.tsx`: the slider, and the six drawings on its open side.
- `Surf.tsx`: "Surf the web, together."
- `Bring.tsx` and `Squad.tsx`: the part for app makers, and its picture.
- `Built.tsx`: the row of projects.
- `Onward.tsx`: the square button with an arrow that goes down to the next part.
- `Frame.tsx` and `frame.module.css`: the running head and the frame's tokens.
- `liftoff.module.css`: the page's color tokens, the opening, the parts in `Parts.tsx`, and the
  rules for less motion and for no scripts. The other parts each have a CSS module of their own.
- `seen.ts`: whether this browser has seen the box burst.
- `start.ts`: when a part starts to play as it's scrolled to.
- `Letters.tsx` and `ease.ts`: one span per letter, for type that moves letter by letter, and
  easing curves.

## The opening

The opening is one screen in two parts, Boxed in and Set free (`PARTS` in `Liftoff.tsx`). It plays
once and stays on the sky.

### Boxed in

The groups are shut in FriendCorp's app with the word "Groups", out of sight. The app is drawn as a
window (`Box.tsx`): a bar across the top with the app's name, tabs under it with the group's own
first, and a bar along the bottom. While the first part plays, FriendCorp makes the app worse, in
the order `copy.ts` gives: a line of small print comes up in the bottom bar (`SMALL_PRINT`), then a
notice comes (`NOTICES`), taking turns and coming sooner each time. A notice is a band that comes
down from under the tabs (an ad, or a bar selling an upgrade) or a pop-up over the window, and one
pop-up strikes out the Export tab. The word has less room each time, so it puts on weight, swells a
notch and pushes the window out. The window's outline is one drawing, so all four sides bow out
together, and what's in the window bends with it. In between, the box rumbles and a side bulges for
a moment, more often and harder as the pressure builds.

On a screen 560px wide or less the box gets fewer things done to it, further apart. Anything marked
`roomy` in `copy.ts` doesn't come, the bottom bar shows only the newest lines of small print, and
the pop-ups go to the window's edges (`edge`) so the word can still be read.

The first part lasts 4.8 seconds (`PARTS` in `Liftoff.tsx`). The squeeze is timed for 6.5 seconds
in `pressure.ts` and stretched to fit what it's given. Keep it under five seconds, the point after
which motion that starts by itself needs a way to stop it.

### Set free

When the first part is over, the outline cracks, holds still for an instant and bursts into ten
pieces (`CUTS` in `pressure.ts`), which are thrown off the screen with the small print and the
notices. The sky and the field open out from the horizon in the same moment, which is where the
page turns from black and white to color, and the word runs out to its full width. The clouds rise
out of where the box was, one after another, in their groups' own colors, and float in the sky with
their names under them: seven on a screen 760px wide or more and five on a narrower one (`WIDE` and
`NARROW` in `clouds.ts`). Further off, smaller and paler groups without names come into the sky
with the names.

The clouds keep their full pace for 1.5 seconds, then slow to a stop as the last of the groups
further off comes in (`SKY_IN` in `clouds.ts`). About 3.5 seconds after the burst the canvas stops
being drawn (`SETTLE` in `Liftoff.tsx`). A mouse over the picture still leans the clouds' sheets
toward it, and keeps the canvas drawing for 1.5 seconds after it stops moving.

Each part has a line and a sentence under the word (`OPENING` in `copy.ts`). The second part's
sentence links to atproto.com, and its words are inert while they're hidden, so the link can't be
reached before it shows. The first part's line and sentence are also the page's description in
search results and link previews (`DESCRIPTION`), and the page's share picture has the second
part's line.

While the box is shut the opening is paper, and so is the part under it, so a rule runs along the
opening's bottom edge. It's drawn under the field, which covers it as it opens out.

### The control row

In the opening's bottom right corner, as far up from the bottom as the margin is in from the sides
(`--deck`), is a row of three buttons (`.deck` in `liftoff.module.css`):

- Get started, filled in, which goes down to the part of that name, as the running head's Get
  started does (`GET_STARTED` in `src/lib/nav.ts`).
- The control, a small square with a sign and no words (`Control` in `Liftoff.tsx`). It's Pause
  while the group is shut in the box, Play once it's paused, and Replay from the moment the box
  bursts. Replay runs the box back, shuts the group in and plays the opening from the start, even
  while the clouds are still rising. The rising clouds can't be paused; they come to rest on their
  own. The control moves the opening only: the box, the clouds and the words. Its names for screen
  readers and under the pointer are `START` in `copy.ts`. Until the script runs, it shows Replay to
  a browser that has seen the box burst and Pause to any other, so its sign doesn't change when the
  script takes over.
- A way down to the first part (`Onward`).

The row is ink on paper and turns to paper as the sky and the field open out under it (`--on`,
which the script writes).

### Return visits

The first time a browser comes to the page, it opens on the box. Once the box has burst, `seen.ts`
stores `liftoff-seen` in localStorage, and every later visit opens on the sky and the field, with
the box already gone and the clouds rising out of where it was. An inline script in the root layout
(`seenScript`, in `src/app/layout.tsx`) reads the key before the first paint and marks `<html>`
with `data-liftoff-seen`, so the shut box never shows for a moment first. The words under the word
are there from the first paint and come up as the page opens (`say-up` in `liftoff.module.css`), so
only the clouds wait for the script, which on a phone can take a second or two.

To see the box again in a browser that has seen it burst, remove `liftoff-seen` from the site's
localStorage. To have the box play on every visit, set `REMEMBER` in `seen.ts` to `false`.

### Getting the clouds on screen sooner

The clouds can't come before the script, so three things get it going sooner:

- Each part after the opening is a Suspense boundary of its own (`Below` in `Liftoff.tsx`, and
  `Later` for the foot), so React hydrates the opening first and the parts after it, or a part
  straight away if someone clicks or taps it. Both are memoized, so the opening's own changes don't
  reach the boundaries.
- Fitting each cloud's sheets (`sheetsFor` in `clouds.ts`) stops at the first point that doesn't
  fit.
- The picture is measured once as it starts, and again only if the typeface comes in late or the
  stage changes size.

On an emulated phone with its processor slowed four times, a return visit's first cloud showed
after about 1.5 seconds (measured on 2026-11-30).

## The parts, in order

`Below` in `Liftoff.tsx` renders the parts in this order. Each part up to Get started is at least a
screen tall and has a way down to the next in its bottom right corner (`Onward.tsx`). Their
backgrounds take turns with paper, so no two colors meet: paper, the field, paper, the deeper
paper, the field, paper, the deeper paper, and then the foot on ink. Each background carries the
grid's column rules like lines on paper, under everything in the part (`--lines` in
`liftoff.module.css`).

A part with something to play starts when it covers a third of the screen, or a third of itself if
it's shorter than the screen (`startShare` in `start.ts`). A part whose top is already above the
middle of the screen when the page loads, as after a reload part way down, is shown played.

On a screen 560px wide or less and under 640px tall, the sentence under the opening's line and the
note in "Sociable, durable, and portable." give way so the picture keeps its room (the
`max-height: 640px` container query in `liftoff.module.css`).

### 1. "Same group, every app."

`EveryApp.tsx`, on paper, with its words in `EVERY`. A phone shows five made-up apps wiping across
its screen one after another behind a line of signal mustard (`apps.tsx` draws them, and
`src/content/demo-apps.ts` lists them). Matchbox Coffee Shop's row, with its picture, name and
regulars, is in the same place in every app, so it's the one thing on the screen that doesn't move.
Labels beside the phone point at the group and at the app. A row of the apps' names stands with
the title and the lede, each name with a bar under it that fills while its app is up, and a note
under the row says the apps are made up (`DEMO_APPS_NOTE` in `src/content/demo-apps.ts`).

It plays while half of the picture is on screen and the tab is visible, an app every 3.8 seconds
(`DWELL`), round and round. Picking an app puts it up, and it goes on from there.

On a wide screen the title, the lede and the row of apps are at the left, and the phone is at the
right between its labels, as tall as the screen has room for. At 960px or less, or held upright,
the words go over the phone and the part grows to hold them. At 720px or less only the top of the
phone shows, cut off under each app's first few things, with the labels at its left, so the part is
about a screen tall. Under 350px the labels go under the phone.

The apps' names haven't been checked against real apps yet.

### 2. "Sociable, durable, and portable."

`Lasting` in `Parts.tsx`, on the field, with its words in `LASTING_WORDS`, `MADE` and `HOLDS`.
Overdue Book Club comes down into place alone, on a canvas of its own, while a wave of weight runs
through the statement and then the note comes on. Four names point at the four things the group's
account holds (`MADE`): Members, the back sheet; Roles, the middle sheet; Account, the front sheet
with the ringed dot; and Rules, a dashed line round the cloud. While the part is on screen the
cloud hovers slowly in place, the names stay put, and the dashed line creeps round it. Other groups
from `groups.ts` float further off round it, smaller and paler (`AROUND` in `clouds.ts`), four of
the six on a screen under 760px wide.

Each name is a button. Pointing at a name, or at the part of the cloud it names, picks that part
out: its sheet darkens and swells, and the rest fade back. Clicking or tapping it opens a card
(`HOLDS`) that says what it is in a sentence or two and shows it in the book club, with no link off
the page. Esc, the card's close button or a click anywhere else in the part closes the card, and
closing it with Esc or the button gives the keyboard back to the name. On a phone, or a tablet
held upright, the card comes up along the bottom and the cloud moves up to make room.

The cards' claims about roles, members and rules were last checked against the spec on 2026-12-01.

### 3. The slider

`Itself.tsx`, on paper, with its words in `ITSELF`. Its title comes in two halves, one over each
side of the picture: "In FriendCorp's app, every group looks the same." in plain grey, and "Out
here, each one can look like itself." as wide and heavy as the type goes. The same six groups are
shown twice, one picture over the other, with a line between them that the reader drags. On
FriendCorp's side, drawn like the opening's window (a black bar, tabs on wider screens, a band of
ads and the first line of small print), every group gets the same grey card with a View group
button, and names longer than 16 characters are cut short. On the open side, sky over field, each
group is drawn its own way (`Looks.tsx`) with the kind of app that might show it that way under it,
such as the book club as a library book in a reading app (`ITSELF.groups`). The groups stand in the
same places on both sides, so dragging the line turns one card at a time into the group it stands
for.

The first time a third of the screen has scrolled to it, the line sweeps from the right edge to the
middle, so FriendCorp's side shows first. If it's already in view when the page loads, the line
starts at the middle. Once the reader takes hold of the line it stays where they leave it. A mouse
can take hold anywhere on the picture; on a touch screen only the handle drags, so the page still
scrolls. The handle is a slider for the keyboard: the arrow keys move it 5 points (20 with Shift),
Page Up and Page Down 20, and Home and End go to either end.

`Looks.tsx` spells each group's name out in pieces, so a group renamed in `groups.ts` has to be
drawn again there.

### 4. "Surf the web, together."

`Surf.tsx` and `surf.module.css`, on the deeper paper, with its words in `SURF`. Under the line,
which is on one line where there's room, the windows of made-up apps are cut through the paper,
standing on the grid's columns, all looking out on one sky and its horizon. The sky is drawn once,
as big as the wall, and cut to the windows. The groups in front are drawn in each window, shifted by
where the window is, so what's in the sky runs on from one window to the next.

Each small group is in the window of an app it would meet in: Sam's Game Night in Natter, Austin
Run Club in Legwork and Overdue Book Club in Dogear (`SURF.small`). The biggest, Kiln Hour, a
made-up potter's channel with 24,000 fans, is too big for any one window, so it shows in pieces
through Showbill, Pinhole and its own site, whose title bar is mustard (`SURF.big`). Kiln Hour's
name hasn't been checked against real channels yet. The groups are SVG clouds in their own colors
(`Cloud` in `src/components/cloud/Cloud.tsx`), and the three small ones are drawn as they are in the
part for app makers.

Where the windows stand, for each width, is set as custom properties on `.surf` in
`surf.module.css`: `--s0c` and the rest for the small groups' three windows, `--b0c` and `--b1c`
and the rest for the biggest group's two apps, and `--stc` and the rest for its site. On a wide
screen the small groups' windows are at the left, over the note, and the biggest group's three are
at the right, clear of the way down in the corner. At 960px or less the small ones stand down the
left and the biggest shows through two windows at the right, Showbill and its own site, with the
note under the wall. The part is at least a screen tall and grows where the windows need room.

Once a third of the screen has scrolled to it, the groups rise into the sky, smallest first. Then,
while it's on screen, they go about the web. Kiln Hour sways slowly to and fro behind its windows,
so all of them show it moving at once, and the small groups bob. On a loop of 36 seconds, two of
the small groups go to each other's windows and back, passing behind the wall between them: first
the game night and the run club, then the run club and the book club. For that, each small group is
in every window's copy of the sky, so whichever window it's in shows it, and each is drawn no bigger
than the smallest window it goes to. Further off, smaller and paler groups without names drift
across the sky, once across the wall in seven minutes (`FAR` in `Surf.tsx`, `--drift`). A mouse over
the part leans the two depths apart a little, the groups in front toward it and the ones further
off away.

Clicking a window, or pressing the wall as a button with the keyboard, sends the sky round once
over six seconds (`LAP`). The groups in front slide behind the wall, turn up in the other apps'
windows, Kiln Hour as a slice of itself in the small ones, and come back to where they started,
while the ones further off go about a third as far. A lap is a wall's width, or further where Kiln
Hour runs past the wall, as on a phone, so none of it is left showing when the lap ends. Both
depths have a second copy that far to the right (`.again`), which is what comes round into view.
The drift runs as a CSS animation and the lap from the script. Nothing on the page says the lap is
there; the button's label, for a keyboard and a screen reader, is `SURF.round`.

### 5. "Let your users bring their squad with them."

`Bring.tsx`, on the field, with its words in `BRING`. The title and the lede are at the left, and at
the right is a picture (`Squad.tsx`): an app drawn as a window that opens empty, with no groups yet,
until Nia signs in. Her groups are clouds in the sky over the app, and one at a time a line comes
down from each cloud's account and the group shows up in the app, with her role in it. The clouds
stay in the sky, since the group lives on its own account. When a third of the screen has scrolled
to the part, the title lets its breath out (`Breath` in `src/components/motion/Breath.tsx`) and the
picture plays once, in CSS. After that, dots keep running down each line, paused while the part
is off screen (`.beads` in `squad.module.css`). The part is at least a screen tall and grows
where it needs to, as on a phone, where the words stand over the picture.

### 6. Get started: "Make something for your people."

`Ways` in `Parts.tsx`, on paper, with its words in `WAYS`. Its id, `lo-ways`, is where the running
head's Get started and the opening's go (`GET_STARTED` in `src/lib/nav.ts`), and so do the
openings in the projects directory. In the left half are the two ways in:

- Start building, a card in signal mustard with ink on it by day and by night. It goes to `/build/`,
  which says what to read first and copies the same words as a prompt for an AI agent.
- Under it, as wide and smaller, Read the spec, in the paper's warm grey (`--paper-2`): its name
  over its line, with an arrow, drawn as the way to Start building is in the phone menu.

Beside them, or under them on a narrower screen, is a list of the records and methods the spec
defines (`WAYS.lexicons`), each a link to its page, and a link to all of them. They're read from
the spec's copy at build time (`draftNames` in `src/lib/proposal.ts`, called in
`src/app/page.tsx`). The part grows to hold them where the screen is short.

The lines under Start building and Read the spec are also what those pages' share pictures say
(`src/lib/share/cards.ts`).

### 7. The projects

`Built.tsx`, on the deeper paper, with its heading in `BUILT`. Up to three projects marked `landing`
in `src/content/projects.ts`, each a picture standing on the horizon (`Picture` in
`src/components/projects/Screen.tsx`), then as many openings ("Your app here", "Your project here")
as it takes to fill the row of three. It has no way down of its own, since the foot is right under
it. If no project is marked `landing`, the row isn't there and Get started's way down goes to the
foot.

### The foot

The site's foot (`src/components/site/Foot.tsx`), the same as on every other page, on ink, with its
way back to the top.

## Code that isn't on the page

`Move` in `Parts.tsx` is a part where the book club moves from one made-up host to another and keeps
everyone. Nothing renders it. Its words are `MOVE` and `MOVE_LINE` in `copy.ts`, its styles are the
moving day section of `liftoff.module.css`, and `clouds.ts` keeps its scene (scene 4, `TRAVEL`, and
the groups on the hosts further off). The `.lent` rules in `liftoff.module.css` give the page's
tokens to a part shown on another page; no page uses them.

## Clouds and canvases

Two parts draw groups on a canvas with `clouds.ts`: the opening, with all of them, and "Sociable,
durable, and portable.", with the book club alone. The other parts draw clouds as SVG with `Cloud`
(`src/components/cloud/Cloud.tsx`).

A cloud is three sheets of cut paper standing on one base: the back sheet is the group's members,
the middle one its roles, and the front one, with a ringed dot on it, its account. Nobody is drawn
one by one, and a bigger group is a bigger cloud. The sheets aren't stuck together. The two in front
sway a little, trail behind when the cloud moves and lean toward a mouse over the picture, and each
sheet grows and shrinks a little in its own time, so a cloud has some depth to it.

A cloud on the canvas is drawn by what's behind it (`Ground` in `clouds.ts`): ink on paper, its
group's own color on the opening's sky and field, and paper on the field of "Sociable, durable, and
portable."

By night the paper turns to the night sky. The page's colors follow from the tokens at the top of
`liftoff.module.css`; the canvases draw rather than style, so they're told the hour (`setNight` in
`clouds.ts`). A tile of stars lies under the sky in the opening and in the windows of "Surf the
web, together." (`--night-stars` in `src/app/globals.css`).

Each picture has a description for screen readers in its component: `FIGURES` in `Liftoff.tsx` and
`Parts.tsx`, `SAYS` in `Itself.tsx` and `FIGURE` in `Surf.tsx`.

## Clocks

The opening has one loop (`frame` in `Liftoff.tsx`) that runs the box (`pressure.ts`) and the clouds
from one clock, so it can play forward, pause, wind back for Replay, or start after the burst on a
return visit. It waits up to 1.2 seconds for the typeface before it starts. It plays only while half
of the opening is on screen, draws only while some of it is on screen and the tab is visible, and
rests once it's paused or has come to rest, drawing again only when a mouse moves over it or
something changes.

"Sociable, durable, and portable." runs on `usePart` in `Parts.tsx`. Its clock starts when the part
covers a third of the screen and runs only while it's on screen, so it waits for anyone who scrolls
away part way through. Its type plays for 2.4 seconds, and the cloud keeps hovering for as long as
the part is on screen.

The other parts move with CSS animations. Their scripts mark a part when it starts (`data-play`),
which lets its held animations go, and while it's off screen (`data-away`), which pauses the ones
that loop. "Same group, every app." moves on to the next app when the bar under the current one's
name has filled, and the bar fills only while half of the picture is on screen.

The opening and the parts whose scripts move something read the reader's motion setting with
`useReducedMotion()`, and set themselves up again if it changes while the page is open.

## Less motion

The page goes by the `data-motion` mark on `<html>` (`src/lib/motion.ts`, and Motion in
[site.md](site.md)). With less motion:

- The opening shows the group already out under its second line, nothing moves and the control
  isn't there. Asked for while the page is open, the opening goes to its second part; asked for
  less motion no longer, it stays at the part it's on.
- "Same group, every app." doesn't play by itself and nothing slides. Picking an app still puts it
  up.
- "Sociable, durable, and portable." is shown played and still. The names and the cards still work.
- The slider's line stands at the middle and doesn't sweep.
- In "Surf the web, together." the groups are at home and still, nothing drifts, the sky doesn't go
  round, and the wall isn't a button.
- The part for app makers shows its title and its picture at their end.
- The ways down jump to the next part instead of scrolling there smoothly (`globals.css`).

## Without scripts

- The opening shows the group already out, with no clouds and no control, and the control row in
  its colors for the sky and the field.
- "Same group, every app." shows the first app alone, without the row of apps to pick from.
- "Sociable, durable, and portable." shows its type played, without the cloud or its names.
- The slider's line stands at the middle, with no knob.
- "Surf the web, together." and the part for app makers play as the page opens. The lap and the
  mouse's lean need the script.

## Changing it

- Words go in `copy.ts`. The landing page's Markdown copy at `/index.md` is made from the same
  exports in `src/lib/markdown.ts`, which lists the parts itself, so a new part goes there too.
- A new part goes in `Below` in `Liftoff.tsx`, in its own `Suspense`, and the part before it points
  at its id through `next`.

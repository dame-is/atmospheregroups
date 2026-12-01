# The landing page

Liftoff is the landing page, picked from seven explorations for it. It joined two of them,
Breakout and Orbit. The explorations were kept in the repo until 2026-11-30, and the notes on
them went with them.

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
web, together.", whose groups keep drifting a little while it's on screen). Its clock
only runs while it's on screen, so it waits for anyone who scrolls away part way through, and
a part that's already on screen or above it when the page loads is shown played. The
opening's bottom corner, as far up from the bottom as the margin is in from the sides, holds
Get started, the opening's control and a way down the page. Get started, filled in, goes down
to the part of that name, as the running head's button does, so someone who doesn't need the
pitch can skip to Start building and Read the spec. The control is a small square with no
words (`Control` in `landing/Liftoff.tsx`, its names for screen readers and under the pointer
in `START` in `landing/copy.ts`): Pause while the group is shut in the box, Play once it's
paused, and Replay from the moment the box bursts, which runs the box back, shuts the group in
and plays the opening from the start, even while the clouds are still rising. The clouds
rising out of the burst box can't be paused; they come to rest on their own a few seconds
later. Until the script comes in, the control shows Replay to a reader who has seen the box
burst, whose opening starts burst, and Pause to anyone else, so its sign doesn't change as the
script takes over. Dame suggested Replay come with the burst on 2026-12-01; until then the
control offered Pause until the clouds had come to rest, and Replay only then. It moves the
opening only: the box, the clouds and the words. The parts below and the foot keep their own
clocks. With less motion, or without the script,
nothing plays and the control isn't there. Dame asked for this row on 2026-12-01. Before,
since 2026-11-25, it held two ways in: Read the spec and a small button that copied the agent
prompt, and then for a day Start building and Read the spec. Until 2026-11-25 the row had
Next, which burst the box straight away, after the burst Rewind, which shut the group back in
and played the opening again, and Pause, which stopped the whole picture, until Dame swapped
Next and Rewind for the ways in and took Pause off. The clouds still come to rest a few
seconds after the burst: they rise, drift a little and slow to a stop as the last of the paler
groups further off comes into the sky, and a moment later, about four seconds in, the picture
stops being drawn (`SETTLE` in `landing/Liftoff.tsx`, `SKY_IN` in `landing/clouds.ts`). Until
2026-12-01 it was drawn for two seconds longer, after nothing could be seen moving. A
mouse over the picture still leans their sheets toward it. The box itself is on screen for
4.8 seconds before it bursts (6.5 until Dame had it cut under 5 on 2026-11-25), with
everything done to it brought closer together to fit.

The first time a browser comes to the page it opens on the box. Once it has seen the box burst
it's remembered in localStorage (`landing/seen.ts`), and every visit after that opens on the
sky and the field, with the box already gone and the clouds rising out of where it was. The
root layout's inline script reads it before the first paint, so the shut box never shows
for a moment first. The words under the word are there from the first paint too, and come up
as the page opens (`say-up` in `landing/liftoff.module.css`), so they don't wait for the
script, which on a phone can take a second or two; only the clouds do, as they're drawn by it.
Until 2026-11-30 the words waited for the script and then faded in, which left a phone on an
empty sky and field for a while. It was switched off while the site was being worked on, so every visit
opened on the box, and switched back on on 2026-11-30: `REMEMBER` in `landing/seen.ts`. To see
the box again in a browser that has seen it burst, remove `liftoff-seen` from the site's
localStorage. A reader who has asked for less motion (see Motion in [site.md](site.md)) always gets the opening that way, with nothing moving: the group already out on
the sky, under "Owned by people, not by apps.".

The clouds can't come before the script, so three things get it going sooner, on any visit.
The parts after the opening are each a Suspense boundary, in a component of their own
(`Below` in `landing/Liftoff.tsx`, and `Later` for the foot), so React gets the opening going
first and the parts once it has. They're memo so the opening's own changes don't reach the
boundaries, since React would get a boundary going there and then to take a change. Fitting
each cloud's sheets (`sheetsFor` in `landing/clouds.ts`) stops at the first point that doesn't
fit, with the same answers as before. And the picture is measured once as it starts, not
again when the typeface is ready if it was already in, or when the stage tells of the size it
was just measured at. On an emulated phone with its processor slowed four times, a return
visit's first cloud came after about 1.5 seconds, down from 2.6, on 2026-11-30.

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
to its full width. Until then the opening is paper, and so is "Same group, every app." under
it, so a rule runs along the opening's bottom, like the head's along its top, for anyone who
scrolls on before the box bursts. It's drawn under the field, which covers it as it opens out. Then the clouds rise out of where the box was, one after another, in their
groups' own colors, and float in the sky, each with its name under it (seven of them on a wide
screen, five on a phone). All of it is worked out from one clock, so a return visit starts
the clock after the burst.

In the parts after that Overdue Book Club carries on alone, coming down into its place as each
one comes into view: held still
under "Sociable, durable, and portable.", on the field so it doesn't run on from the paper of the part
before it, with a note on each thing its account holds pointing at the
sheet that stands for it, and a dashed line round the cloud for its rules. There it hovers
slowly in place while the names of the notes stay put, and the dashed line creeps round it.
Each name is a button: pointing at a name or at the part of the cloud it names picks that part
out (its sheet darkens and swells, the rest fade back), and picking it opens a card on it,
with what it is in a sentence or two and how it looks in the book club, and no link or button
to another page (Dame took the links to the spec out on 2026-12-01). The cards' wording is in `landing/copy.ts` (`HOLDS`), rewritten on
2026-12-01 to say less about how each works. On a phone the card comes up along the bottom and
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
and the second as it lands. A sheet swells a little as its note
comes on, and all three as the cloud lands. A cloud is drawn by what's behind it: ink on
paper, its group's color on the opening's sky, and paper on the sky and the field of the
later parts, except in "Surf the web, together." (below). The controls in the opening go from ink to paper as the sky and the field open
out under them.

"Surf the web, together." (`Surf.tsx`, `surf.module.css`) doesn't follow the book club.
Dame picked it on 2026-12-01 from six mockups, a blend of two of them; until then the book club
rode a band there naming kinds of groups, with a mouse drawing it along the band. It's on the
deeper paper, with the line across the top, on one line where there's room, and under it the
windows of made-up apps (`src/content/demo-apps.ts`), cut through the paper and standing on the
grid's columns, all looking out on one sky and its horizon. The sky is drawn once, as big as
the wall, and cut to the windows, and the groups in front are drawn in each window, moved back by
where the window is, so what's in the sky runs on from one window to the next. A small group fits in the window of an app it would meet in: Sam's Game Night
in Natter, the run club in Legwork and the book club in Dogear, drawn as they are in the part for
app makers. The biggest, Kiln Hour, a made-up potter's channel with 24,000 fans, is too big for
any one window, so it shows in pieces through Showbill, Pinhole and its own site, whose title bar
is mustard. Its name hasn't been checked against real channels yet. The groups are in their own
colors here, as they are once they're out in the opening's sky. Which group is in which window is
`SURF` in `landing/copy.ts`; where the windows stand, for each width, is in `surf.module.css`. On a
wide screen the small groups' windows are at the left and the biggest group's three at the right,
clear of the note in the corner. Narrower, the small ones stand down the left and the biggest
shows through two windows at the right, one app and its own site, with the note under them. The
part is at least a screen tall and grows where the windows need the room, as on a short phone.
The groups rise into the sky, smallest first, once a third of the screen has scrolled to the
part. Then, while it's on screen, they go about the web. Kiln Hour drifts slowly to and fro
behind its windows, so all of them show it moving at once. Every so often two of the small
groups go to each other's windows, passing behind the wall between, and come back: first the
game night and the run club, then the run club and the book club, on a loop of 36 seconds. For
that, each small group is in every window's copy of the sky, and the small groups' three windows
are set on the part itself (`--s0c` and the rest in `surf.module.css`), where each group can
work out where both its windows are, and so are the biggest group's (`--b0c`, `--stc`), which
the sky behind the wall is cut to. Each group is drawn no bigger than the smallest of the
windows it goes to lets it be.

Further off, behind them, smaller and paler groups without names drift slowly across the sky,
once across the wall in seven minutes (`FAR` in `Surf.tsx`, `--drift`), like the groups further
off round the opening and the book club held still. A mouse over the part leans the two depths
apart a little, the groups in front toward it and the ones further off away. Tapping a window,
or pressing the wall as a button with a keyboard, sends the sky round once over six seconds: the
groups in front slide behind the wall and turn up in the other apps' windows, Kiln Hour as a
slice of itself in the small ones, and come round to where they started, while the ones further
off go about a third as far. They go a wall's width, or, where Kiln Hour runs on past the wall,
as it does on a phone, far enough for all of it to go by, so its second copy never meets it and
none of it is left showing when the lap ends. Both depths have a second copy that far to the
right, which is what comes round into view; the drift runs as a CSS animation, and the
lap as one from the script. It's an Easter egg, added on 2026-12-01, so nothing on the page
says it's there; the button's label, for a keyboard and a screen reader, is `SURF.round`, a
draft. With reduced motion the groups are at home and still, nothing drifts, the sky doesn't go
round, and the wall isn't a button.

The parts' colors take turns with paper, so no two colors meet: "Same group, every app." on
paper, the field, paper, the deeper paper with the sky and the field in its windows, the field,
and then Get started's paper and the projects' deeper paper. Then come two parts for the two ways in, each of which began on a page of its own.
They're a pair: one group in every app, and then one person's groups coming into one app.
First, after "Surf the web, together.", which it shows, "Same group, every app."
(`EveryApp.tsx`), for community organizers, on paper, without the field behind the phone: on a wide screen the title, the lede
and the apps, as a list,
at the left, and the phone at the right between its labels, as tall as the screen has room
for. On a narrower screen the words go over the phone and the part grows to hold them, and the
phone is as tall as the screen has room for on its own, so it's whole once it's scrolled to.
On a phone (720px across or less) only the top of the phone shows, cut off on a line under
each app's first few things, with the labels at its left and their lines to the screen, so the
part is about a screen tall. Under 350px across the labels go under the phone. Until
2026-11-30 a phone had the whole phone with the labels under it, a screen and a half.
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
`landing/copy.ts`), headed "Make something for your people." since 2026-12-01, when Dame
picked it over "Get started.", which said the same as the card under it. Start building leads, a card in signal mustard in half the width, which
goes to the page that says what to read first and copies the prompt. Under it, as wide and
smaller, is the way to the spec, drawn as the way to Start building is in the phone menu:
Read the spec over its line, in the paper's warm grey, with an arrow. Dame put Start building
first on 2026-12-01. Before, Read the spec was the card, and under it Build with your agent,
a button that copied the agent prompt and turned to ink once it had. Until 2026-11-25 that
was a card of its own on the sky, beside the spec's; before 2026-11-24 the two were doors the
height of the screen in giant type.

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
first set free and not only at the end. Since 2026-12-01 it says "Built on atproto. Made by
you.", with a link to atproto.com. The page's description in search results and link previews is the
first part's line and the sentence under it. The words of the second part are inert while they're
hidden, so the link can't be reached before it shows. It also uses Breakout's frame and typeface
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

import type { DemoAppKey } from "@/content/demo-apps";
import {
  BOOK_CLUB,
  COFFEE_SHOP,
  type ExampleGroup,
  GAME_NIGHT,
  KILN_HOUR,
  RUN_CLUB,
} from "@/content/groups";
import { BUILD_HREF, EXTERNAL, SPEC_HREF } from "@/lib/nav";
import { site } from "@/lib/site";

// The landing page's words, all of them drafts for Dame to rewrite. Some
// began on pages and explorations that are no longer in the repo, and say so
// where they're kept: the box's names and two statements from Breakout, the
// opening's two lines from Orbit, and the two parts for the ways in from the
// organizers' and app makers' pages.

// The opening, which plays on its own (Liftoff.tsx): the group shut in the
// box, and then set free. Each view has a line and a sentence under it. The
// second line is also the share picture's headline (src/lib/share/cards.ts). The
// lines are Orbit's first two chapters.
//
// Under the second line, where the group is first set free, the page names
// the network it's set free onto, with a link to atproto.com: Daniel's
// suggestion (2026-12-01), and then who makes it, in Dame's words the same
// day. Until then it said what a group's own account on the AT Protocol lets
// it do, in a sentence of Dame's (2026-11-25) that was long and said what the
// parts after it say better. The second view's sentence is in three pieces:
// the words before the link, the link, and the words after it.
export const OPENING = [
  {
    // A draft for Dame. It says what a group is up against without naming
    // anything done to it.
    title: "A group is bigger than any one app.",
    body: "Its data and context shouldn't be hard to move, switch, or use across platforms.",
  },
  {
    title: "Owned by people, not by apps.",
    body: "Built on ",
    link: { text: "atproto", href: EXTERNAL.atproto },
    after: ". Made by you.",
  },
] as const;

// The landing page's description in search results and link previews
// (src/app/page.tsx), and the site's for a page that names none: the
// opening's first line and the sentence under it, as the page says them. A
// shared link's picture has the second line in its big letters
// (src/lib/share/cards.ts), so between them a preview says the whole
// opening. Until 2026-12-01 it was the sentence the page used to say under
// the second line.
export const DESCRIPTION = `${OPENING[0].title} ${OPENING[0].body}`;

// What's written on FriendCorp's box: the app's name and the group's on the
// lid (Box.tsx).
export const BOX = {
  app: "FriendCorp",
  group: "Overdue Book Club",
};

// What FriendCorp does to its app while the group is shut in it, in the
// opening's first view. The app is the box, drawn as a window (Box.tsx): its
// name and the group's are in BOX, above, and the rest of what's written in
// it is here. Lines of small print come up in the bar along the bottom, and
// notices come: bands that come down from under the tabs, and pop-ups over the
// window. They take turns, a line and then a notice, for as long as there are
// both, and come faster each time (pressure.ts). Then the wording of the
// parts after the opening, and Get started near the end.

// A small box, as on a phone, has room for fewer of these, set bigger. A line
// or a notice marked `roomy` only comes where the box has room for them all.

// The small print, in the order it comes up. Each new line goes in over the
// last, so the first ends up at the bottom.
export const SMALL_PRINT: { text: string; roomy?: boolean }[] = [
  { text: "Photos may be used to train our models." },
  { text: "Groups over 50 members need a Pro plan.", roomy: true },
  { text: "Member lists can't be exported.", roomy: true },
  { text: "Leaving deletes everything." },
];

// The tabs beside the group's own, across the top of the window.
export const TABS = ["Members", "Events", "Export"];

// A band comes down from under the tabs and takes room from the group: an ad,
// or a bar with something to buy on it. An ad says nothing: it's a row of ad
// spaces, and `spaces` is how many pop in along it once it's down, as many as
// the window has room for. A bar says `text`, and `action` is what its button
// says.
export type Band =
  | { kind: "band"; look: "ad"; spaces: number; roomy?: boolean }
  | { kind: "band"; look: "bar"; text: string; action?: string; roomy?: boolean };

// A pop-up comes up over the window. `x` and `y` are where its middle goes:
// across from the middle of the word in word widths, and down from the top of
// the word in box heights. A small box, as on a phone, it would bury. There
// it goes to the window's edge and leaves the word showing: `edge` is where,
// across and down, measured the same way. `strikes` is a tab it takes away,
// which is struck out from then on.
export interface Popup {
  kind: "popup";
  text: string;
  action?: string;
  strikes?: string;
  roomy?: boolean;
  x: number;
  y: number;
  edge: [number, number];
}

// The notices, in the order they come.
export const NOTICES: (Band | Popup)[] = [
  { kind: "band", look: "ad", spaces: 3 },
  { kind: "band", look: "bar", text: "Pay to reach your own members.", action: "Upgrade" },
  {
    kind: "popup",
    text: "Export removed.",
    strikes: "Export",
    roomy: true,
    x: -0.53,
    y: 0.6,
    edge: [-0.3, 1.34],
  },
  {
    kind: "popup",
    text: "Terms changed.",
    action: "Accept",
    x: 0.55,
    y: 0.66,
    edge: [0.62, -0.76],
  },
  { kind: "band", look: "bar", text: "Messages are Pro only.", action: "Go Pro", roomy: true },
];
export const BANDS = NOTICES.filter((n): n is Band => n.kind === "band");
export const POPUPS = NOTICES.filter((n): n is Popup => n.kind === "popup");

// After "Sociable, durable, and portable.": the same six groups twice, with a line
// between that the reader drags (Itself.tsx). On one side they're in
// FriendCorp's app, each in the same grey card. On the other they're out under the sky, each drawn its own way, in a place where an app
// might show it that way. The groups are the ones whose clouds rise out of
// the box in the opening (`group` is their place in GROUPS, in groups.ts),
// so they're made up, and so are the apps. `looks` is how each is drawn, read
// out for anyone who can't see it. The note is Dame's words (2026-11-25).
export const ITSELF = {
  flat: "In FriendCorp's app, every group looks the same.",
  loud: "Out here, each one can look like itself.",
  note: "Because the group owns its data and social graph, it can go where it wants or build what it wants: a site of its own, or a custom app made for the way it meets.",
  groups: [
    {
      key: "book",
      group: 0,
      place: "In a reading app",
      looks: "a library book with a mustard cover",
    },
    {
      key: "choir",
      group: 5,
      place: "In a calendar",
      looks: "a concert poster, lilac on black, with notes on a staff",
    },
    { key: "game", group: 6, place: "In a group chat", looks: "a playing card" },
    { key: "run", group: 2, place: "In a running app", looks: "a race bib with the number 38" },
    {
      key: "coffee",
      group: 1,
      place: "On its own site",
      looks: "a lilac matchbox, open on a row of matches",
    },
    { key: "tenants", group: 3, place: "In a neighborhood app", looks: "a yard sign" },
  ],
} as const;

// The fifth part: surf the web, together (Surf.tsx). The line is Breakout's.
// Under it, apps' windows cut through the paper look out on one open sky,
// with groups of every size out in it. Each small group fits in the window of
// an app it would meet in, made up like the apps themselves (demo-apps.ts).
// The biggest is too big for any one window, so it shows through three at
// once, its own site among them. Dame picked it from mockups on 2026-12-01,
// with a creator's fans as the biggest group, where the mockup had a
// neighborhood, and the note's "a whole fandom" to match. The note's words
// are Dame's, rewritten on 2026-12-01.
// Until then the book club rode a band naming kinds of groups.
// Which group is in which window is here; how big each is drawn and in what
// color is in Surf.tsx. The site's name is made up, on the .example domain
// like the book club's handle. A draft, like the rest.
export const SURF = {
  line: "Surf the web, together.",
  note: `From a few friends to a whole fandom, ${site.name} will let you and your community stay connected and social across every website... including one you build for yourself.`,
  small: [
    { group: GAME_NIGHT, app: "natter" },
    { group: RUN_CLUB, app: "legwork" },
    { group: BOOK_CLUB, app: "dogear" },
  ],
  big: {
    group: KILN_HOUR,
    // A potter's channel, for anyone who can't see the picture.
    what: "a potter's channel",
    apps: ["showbill", "pinhole"],
    site: "kilnhour.example",
    place: "Its own site",
  },
} as const satisfies {
  line: string;
  note: string;
  small: readonly { group: ExampleGroup; app: DemoAppKey }[];
  big: {
    group: ExampleGroup;
    what: string;
    apps: readonly DemoAppKey[];
    site: string;
    place: string;
  };
};

// Moving day: change hosts, keep everyone. The group lifts off one host's plot and lands
// on another's. The statement is set a line at a time, without its full
// stops, which are drawn in the signal mustard. The hosts are made up, and so
// is their .example domain, so no real host reads as the one being left.
// While the group stands on the first host's plot, notices go up on it one
// after the other, as FriendCorp's come up in its app: why a group would
// want to leave. The group goes, and the notices stay. Not every host can
// move a group yet, and the note says so.
export const MOVE = {
  lines: ["Change hosts", "Keep everyone"],
  note: "A host is the service that keeps a group online. A group can move to another one and take its members, roles and rules. Not every host supports moving yet.",
  hosts: [
    { name: "Host A", at: "host-a.example" },
    { name: "Host B", at: "host-b.example" },
  ],
  // Stuck up on the first host's plot before the group leaves, in this order.
  why: ["Prices going up.", "Closing in March."],
};
export const MOVE_LINE = MOVE.lines.map((line) => `${line}.`).join(" ");

// Under "Sociable, durable, and portable.": the four things the group's
// account holds, in the order of the notes on the book club's cloud.
export const MADE = ["Account", "Members", "Roles", "Rules"] as const;

// What each of them is, for the card that opens when one of them is picked on
// the book club's cloud (Parts.tsx). Keyed by the names in MADE. Each says
// what it is in a sentence or two and shows it in the book club, which is
// made up like everything in it. That's all a card holds: until 2026-12-01
// each ended on a link to where the spec says more, and Dame took the links
// out so the cards stay brief and don't lead off the page.
//
// Rewritten on 2026-12-01 after Daniel said the cards were in the weeds and
// read as machine-made: they had said how each works in records, and a note
// under each example said again that it's the same in every app. The notes
// are gone, and the words are a draft for Dame. The claims were checked
// against the spec that day. Rules had moved since the cards were first
// written: they're kept in the members space now, not with the group's
// profile, and a report can cite one. The
// roles are the spec's conventions: hosts make `admin` and `member` for a new
// group, and `moderator` is one a group may add.
export type HoldExample =
  | { kind: "handle"; handle: string }
  | { kind: "people"; count: number }
  | { kind: "roles"; rows: readonly (readonly [string, number])[] }
  | { kind: "rules"; rows: readonly string[] };

export const HOLDS: Record<string, { text: string; example: HoldExample }> = {
  Account: {
    text: "The group has its own account on atproto, with a handle like a person's.",
    example: { kind: "handle", handle: "@overduebooks.example" },
  },
  Members: {
    text: "Someone is a member once the group lets them in and they confirm it.",
    example: { kind: "people", count: 214 },
  },
  Roles: {
    text: "Who can do what. New groups start with admins and members, and can add roles of their own, like moderators.",
    example: {
      kind: "roles",
      rows: [
        ["Admin", 2],
        ["Moderator", 5],
        ["Member", 214],
      ],
    },
  },
  Rules: {
    text: "The group writes its own rules. Someone reporting a post can say which rule it breaks.",
    example: {
      kind: "rules",
      rows: [
        "Spoilers go behind a warning.",
        "Be kind about other people's taste.",
        "You don't have to finish the book to come.",
      ],
    },
  },
};

// The two parts for the ways in, one group in every app and then one
// person's groups coming into one app. Each began as part of a page of its
// own, for community organizers and for app makers, which were kept back
// from the launch and then taken out of the repo on 2026-11-30.
//
// First of all the parts after the opening, "Same group, every app.":
// Matchbox Coffee Shop in one app after another, on a phone (EveryApp.tsx).
// The apps are in src/content/demo-apps.ts. The lede and the lines beside
// the phone, under "The group" and "The app", are Dame's words (2026-11-25
// and 2026-11-29).
export const EVERY = {
  apps: {
    title: "Same group, every app.",
    lede: "No more starting over.",
    stays: "Works across experiences.",
    app: "Recognizes and welcomes the group.",
  },
  group: COFFEE_SHOP,
  // The group's cloud: how big it is, and which shape (Cloud.tsx).
  cloud: { members: 30, seed: 57 },
};

// The part after it (Lasting in Parts.tsx) was headed "No more starting
// over." with Breakout's note under it until 2026-11-25, when that line moved
// up to the part before and Dame gave this one its own headline and note. Dame's words, the note's ending picked from
// a few drafts.
export const LASTING_WORDS = {
  title: "Sociable, durable, and portable.",
  note: `${site.name} are part of an open network built by many people, so no single company owns your group or decides where it can go.`,
} as const;

// Then, just before Get started, the part for app makers: its title and
// lede, and the picture beside them (Squad.tsx). The lede is Daniel's
// (2026-12-01), in place of one that read as corporate, with "their groups"
// so that "millions" counts only the accounts: Bluesky alone reported nearly
// 46 million registered accounts in August 2026, and groups under the
// standard are new.
export const BRING = {
  title: "Let your users bring their squad with them.",
  lede: `When your app implements the ${site.name} standard, it becomes usable by millions of existing Atmosphere accounts and their groups.`,
};

// The last part: get started (Ways in Parts.tsx). Start building
// (src/content/build.ts) is the way in, the card in signal mustard: the page
// that says what to read first and copies the same words as a prompt for
// someone's AI app. Under it, smaller, in the paper's warm grey, reading the
// spec. Dame asked for Start building to lead on 2026-12-01, the day it
// became a page. Before, the spec was the card and under it a smaller button
// copied the prompt, since 2026-11-25, when Dame asked for the spec on its own
// so the page wouldn't read as an AI product. Until 2026-11-24 there were two
// doors the height of the screen, with "Agent quick start" and "Read the
// proposal" in giant type, and then until 2026-11-25 two cards side by side,
// building with your agent as the sky's. Each line says what its page is,
// and that page's share picture says it too (src/lib/share/cards.ts). The
// lines were rewritten on 2026-12-01, when Dame found the old ones read as
// machine-made: both were lists that opened on "What". Start building's was
// rewritten again later that day, after the page's lede, which says it's for
// anyone to read or copy for an agent: until then it said to paste one prompt
// into an AI app, and the card said "Get the prompt". A draft for Dame to
// rewrite. The headline is Dame's pick (2026-12-01) from a round of drafts;
// it was "Get started." until then, which said the same as the card under
// it. The part is still Get started to the running head's button
// (GET_STARTED in src/lib/nav.ts) and the foot, which go to it.
export const WAYS = {
  title: "Make something for your people",
  build: {
    href: BUILD_HREF,
    name: "Start building",
    line: "Where to begin with groups on atproto. Read it yourself, or copy it for your AI agent.",
    go: "Open the page",
    // Beside the way to the page, a button that copies the page as Markdown
    // without going there, as its own button does, and what it says once it
    // has. Dame asked for it on 2026-12-01. A draft for Dame.
    copy: "Copy for your agent",
    copied: "Copied",
  },
  spec: {
    href: SPEC_HREF,
    name: "Read the spec",
    line: "The whole spec on one page. Every lexicon it names links to its schema.",
  },
  // Beside the two ways, the lexicons the spec defines, of the kinds named here
  // (their titles on the spec's lexicons page, draftGroups in
  // src/lib/proposal.ts), each a link to its page, and a link to all of them.
  // Dame picked it on 2026-11-29 from five mockups for the room beside the
  // card. The heading and the link's words are Dame's (2026-12-01), in place of
  // "The lexicons it defines" and "All its lexicons".
  lexicons: {
    title: "Lexicons for Groups",
    kinds: ["Records", "Methods"],
    all: "View all lexicons",
  },
} as const;

// Under Get started, a few of the projects that use the standard (Built.tsx).
// The heading is a draft for Dame. Until 2026-12-01 a lede of Dame's stood
// beside it.
export const BUILT = {
  title: `Already working with ${site.name}.`,
} as const;

// The opening's control (Liftoff.tsx), named by what it does, for screen
// readers and under the pointer: Pause while the opening plays, Play once
// it's paused, Replay once it's over. Beside it in the bottom row, Get
// started goes down to the part of that name, with the running head's words
// (GET_STARTED in src/lib/nav.ts). Dame asked for the two on 2026-12-01.
// Before, since 2026-11-25, the row held two ways in: Read the spec and Copy
// prompt, and then Start building and Read the spec. A draft for Dame.
export const START = {
  pause: "Pause the animation",
  play: "Play the animation",
  replay: "Replay the animation",
} as const;

import type { DemoAppKey } from "@/content/demo-apps";
import {
  BOOK_CLUB,
  COFFEE_SHOP,
  type ExampleGroup,
  GAME_NIGHT,
  KILN_HOUR,
  RUN_CLUB,
} from "@/content/groups";
import { SPEC_HREF } from "@/lib/nav";
import { site } from "@/lib/site";

// The landing page's words, all of them drafts for Dame to rewrite. Some
// began on pages and explorations that are no longer in the repo, and say so
// where they're kept: the box's names and two statements from Breakout, the
// opening's two lines from Orbit, and the two parts for the ways in from the
// organizers' and app makers' pages.

// The opening, which plays on its own (Liftoff.tsx): the group shut in the
// box, and then set free. Each view has a line and a sentence under it. The
// second line is also the share picture's headline (src/lib/share/cards.ts). The
// lines are Orbit's first two chapters. The second sentence is the landing
// page's own (Dame's words, 2026-11-25); it names atproto, so the page says
// what the network is where the group is first set free.
export const OPENING = [
  {
    // A draft for Dame. It says what a group is up against without naming
    // anything done to it.
    title: "A group is bigger than any one app.",
    body: "Its data and context shouldn't be hard to move, switch, or use across platforms.",
  },
  {
    title: "Owned by people, not by apps.",
    body: `With ${site.name}, a community gets its own account on the AT Protocol, so it works in any app that supports the standard.`,
  },
] as const;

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
// neighborhood, and the note's "a whole fandom" to match (Dame's words).
// Until then the book club rode a band naming kinds of groups.
// Which group is in which window is here; how big each is drawn and in what
// color is in Surf.tsx. The site's name is made up, on the .example domain
// like the book club's handle. A draft, like the rest.
export const SURF = {
  line: "Surf the web, together.",
  note: `From a few friends to a whole fandom, ${site.name} will let you and your community stay connected and social across every platform… even your own.`,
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
// what it is, shows it in the
// book club, which is made up like everything in it, and links to where the
// spec says more, by its sections' anchors on /spec/: The model, Roles &
// Access, and Presence & Discoverability. The claims were written from the
// docs, and checked against those sections on 2026-11-24, when the links
// moved from the docs to the spec.
export type HoldExample =
  | { kind: "handle"; handle: string; note: string }
  | { kind: "people"; count: number; note: string }
  | { kind: "roles"; rows: readonly (readonly [string, number])[]; note: string }
  | { kind: "rules"; rows: readonly string[]; note: string };

export const HOLDS: Record<
  string,
  { text: string; example: HoldExample; more: { href: string; label: string } }
> = {
  Account: {
    text: "The group has an account of its own on the network, with a handle and an ID that lasts, like a person's. It isn't kept inside any one app.",
    example: {
      kind: "handle",
      handle: "@overduebooks.example",
      note: "The same handle in every app that supports the standard.",
    },
    more: { href: `${SPEC_HREF}#the-model`, label: "What a group is" },
  },
  Members: {
    text: "Who's in the group. Joining takes two records: the group writes one to let someone in, and they write one of their own to say they belong.",
    example: {
      kind: "people",
      count: 214,
      note: "Each of them joined once, and is a member in every app the club is in.",
    },
    more: { href: `${SPEC_HREF}#roles--access`, label: "How membership works" },
  },
  Roles: {
    text: "Names for what people can do, like owner or moderator. A member can hold more than one, and can do whatever any of their roles allows.",
    example: {
      kind: "roles",
      rows: [
        ["Owner", 2],
        ["Moderator", 5],
        ["Member", 214],
      ],
      note: "Two owners, so the club never depends on one person's account.",
    },
    more: { href: `${SPEC_HREF}#roles--access`, label: "How roles work" },
  },
  Rules: {
    text: "Kept with the group's profile, where every app can read them. Each rule is a record of its own, so a moderator's label can point to the exact rule.",
    example: {
      kind: "rules",
      rows: [
        "Spoilers go behind a warning.",
        "Be kind about other people's taste.",
        "You don't have to finish the book to come.",
      ],
      note: "Every app the club is in reads the same three.",
    },
    more: { href: `${SPEC_HREF}#presence--discoverability`, label: "Where rules are kept" },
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
// lede, and the picture beside them (Squad.tsx).
export const BRING = {
  title: "Let your users bring their squad with them.",
  lede: `By implementing the ${site.name} standard into your app, you'll widen your potential user base and become a digital third space for anyone who spends time online with their friends.`,
};

// The last part: get started (Ways in Parts.tsx). Reading the spec is the
// way in, the field's card. Under it a small button copies the agent quick
// start (src/content/prompts.ts), which has someone's AI app read the spec and
// its lexicons with them; its words are in src/components/prompt/words.ts, as
// on the spec's page. Until 2026-11-24 there were two doors the height of the
// screen, with "Agent quick start" and "Read the proposal" in giant type. Then
// until 2026-11-25 there were two cards side by side, building with your agent
// as the sky's, until Dame asked for the spec on its own with a smaller quick
// start under it, so the page doesn't read as an AI product. The spec's line
// follows what the spec's page says it holds. A draft for Dame to rewrite.
export const WAYS = {
  title: "Get started",
  spec: {
    href: SPEC_HREF,
    name: "Read the spec",
    line: "What a group is on atproto, how apps and group hosts work with one, and the lexicons they share.",
    go: "Start reading",
  },
  // Beside the spec's card, the lexicons it defines, of the kinds named here
  // (their titles on the spec's lexicons page, draftGroups in
  // src/lib/proposal.ts), each a link to its page, and a link to all of them.
  // Dame picked it on 2026-11-29 from five mockups for the room beside the
  // card. The words are a draft for Dame.
  lexicons: {
    title: "The lexicons it defines",
    kinds: ["Records", "Methods"],
    all: "All its lexicons",
  },
} as const;

// The two ways in that sit in the opening's bottom row, so someone who
// doesn't need the pitch can start without scrolling down to Get started:
// the spec, and a small button that copies the agent quick start (the same
// prompt as Get started's). Dame asked for them in place of Rewind on
// 2026-11-25. A draft for Dame to rewrite.
export const START = {
  spec: WAYS.spec.name,
  prompt: "Copy prompt",
  // On the narrowest phones, beside the copy icon.
  promptShort: "Prompt",
} as const;

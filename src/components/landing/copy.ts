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

// The landing page's words, and the data each part needs to lay them out.

// The opening's two views (Liftoff.tsx): the group shut in the box, then set free. Each has a
// line and a sentence under it. The second line is also the share picture's headline
// (src/lib/share/cards.ts). The second sentence is in three pieces: before, link, after.
export const OPENING = [
  {
    // Says what a group is up against without naming anything done to it.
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

// The description in search results and link previews, for the landing page (src/app/page.tsx)
// and any page that sets none (src/app/layout.tsx): the opening's first line and its sentence.
// The share picture carries the second line, so together a preview says the whole opening.
export const DESCRIPTION = `${OPENING[0].title} ${OPENING[0].body}`;

// What's written on FriendCorp's box: the app's name and the group's on the
// lid (Box.tsx).
export const BOX = {
  app: "FriendCorp",
  group: "Overdue Book Club",
};

// What FriendCorp does to its app, the box drawn as a window, while the group is shut in it.
// Lines of small print come up in the bar along the bottom, and notices come: bands down from
// under the tabs and pop-ups over the window. They alternate, a line then a notice, for as long
// as there are both, and come faster each time (pressure.ts).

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

// Itself (Itself.tsx): the same six groups twice, with a line between that the reader drags. On
// one side they're in FriendCorp's app, each in the same grey card; on the other each is drawn
// its own way, in a place where an app might show it. `group` is the index in GROUPS
// (groups.ts); the groups and apps are made up. `looks` describes each drawing for screen readers.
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

// Surf (Surf.tsx): apps' windows onto one open sky, with groups of every size in it. Each small
// group is in the window of an app it would meet in, made up like the apps (demo-apps.ts). The
// biggest shows in pieces through its apps' windows and its own site at once. Which group is in
// which window is here; how big each is drawn and in what color is in Surf.tsx. The site's name
// is made up, on the .example domain like the book club's handle.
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
  // The windows' button label, for a keyboard or a screen reader: the sky goes round once,
  // through every window.
  round: "Send the sky round",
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
  round: string;
};

// Move (Parts.tsx), not rendered on the page: the group lifts off one host's plot and lands on
// another's. `lines` are set a line at a time, without the full stops Parts.tsx adds. The hosts
// and their .example domain are made up, so no real host reads as the one being left.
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

// Lasting's four things the group's account holds, in the order of the notes on the book club's
// cloud.
export const MADE = ["Account", "Members", "Roles", "Rules"] as const;

// The card that opens when one of MADE is picked on the book club's cloud (Lasting in
// Parts.tsx), keyed by those names: what it is in a sentence or two, and an example from the
// made-up book club. Claims checked against the spec on 2026-12-01: rules are kept in the
// members space and a report can cite one; hosts make `admin` and `member` roles for a new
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

// EveryApp, the first part after the opening: Matchbox Coffee Shop in one app after another, on
// a phone (EveryApp.tsx; the apps are in src/content/demo-apps.ts). `stays` and `app` are the
// lines beside the phone, under "The group" and "The app".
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

// Lasting's heading and note (Parts.tsx).
export const LASTING_WORDS = {
  title: "Sociable, durable, and portable.",
  note: `${site.name} are part of an open network built by many people, so no single company owns your group or decides where it can go.`,
} as const;

// Bring's title and lede (Bring.tsx), for app makers. In the lede "millions" counts the accounts
// only, not "their groups": Bluesky alone reported nearly 46 million registered accounts in
// August 2026, and groups under the standard are new.
export const BRING = {
  title: "Let your users bring their squad with them.",
  lede: `When your app implements the ${site.name} standard, it becomes usable by millions of existing Atmosphere accounts and their groups.`,
};

// Ways, the Get started part (Parts.tsx): Start building (src/content/build.ts) is the one card,
// with the link to the spec under it. Each `line` says what its page is and is also that page's
// share picture line (src/lib/share/cards.ts) and its entry in src/lib/markdown.ts. The links
// that go to the part call it Get started (GET_STARTED in src/lib/nav.ts).
export const WAYS = {
  title: "Make something for your people",
  build: {
    href: BUILD_HREF,
    name: "Start building",
    line: "Where to begin with groups on atproto. Read it yourself, or copy it for your AI agent.",
    go: "Open the page",
  },
  spec: {
    href: SPEC_HREF,
    name: "Read the spec",
    line: "The whole spec on one page. Every lexicon it names links to its schema.",
  },
  // The spec's lexicons beside the two ways, each a link to its page, then a link to all of
  // them. `kinds` must match group titles from draftGroups in src/lib/proposal.ts, as on the
  // spec's lexicons page; src/app/page.tsx reads them at build time.
  lexicons: {
    title: "Lexicons for Groups",
    kinds: ["Records", "Methods"],
    all: "View all lexicons",
  },
} as const;

// Built's heading, over a few of the projects that use the standard (Built.tsx).
export const BUILT = {
  title: `Already working with ${site.name}.`,
} as const;

// The opening's control (Control in Liftoff.tsx), named by what it does, for screen readers and
// under the pointer: Pause while the group is shut in the box, Play once it's paused, Replay
// once the box has burst.
export const START = {
  pause: "Pause the animation",
  play: "Play the animation",
  replay: "Replay the animation",
} as const;

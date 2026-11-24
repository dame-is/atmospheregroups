import { getAudience } from "@/content/audiences";
import { site } from "@/lib/site";

// What FriendCorp does to its app while the group is shut in it, in Liftoff's
// first part. The app is the box, drawn as a window (Box.tsx): its name and
// the group's are Breakout's (its copy.ts), and the rest of what's written in
// it is here. Lines of small print come up in the bar along the bottom, and
// notices come: bands that come down from under the tabs, and pop-ups over the
// window. They take turns, a line and then a notice, for as long as there are
// both, and come faster each time (pressure.ts). Then the wording of the part
// after the opening, where the reader drags a line between FriendCorp's app
// and the open network, and of the fourth part, where the group moves to
// another host, and the two doors near the end, which ask people to add
// groups to their app. The rest of Liftoff's wording is Breakout's and
// Orbit's, and the two parts before the doors, one for community organizers
// and one for app makers, are borrowed from their pages (EVERY and BRING,
// below). All of it is a draft for Dame to rewrite.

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

// Between the opening and "No more starting over.": the same six groups
// twice, with a line between that the reader drags (Itself.tsx). On one
// side they're in FriendCorp's app, each in the same grey card. On the other
// they're out under the sky, each drawn its own way, in a place where an app
// might show it that way. The groups are Orbit's, the ones whose clouds rise
// out of the box in the opening (`group` is their place in its GROUPS), so
// they're made up, and so are the apps. `looks` is how each is drawn, read
// out for anyone who can't see it. The note follows the docs as they stand:
// a group's data is in spaces under its own account (core concepts), but
// what members write there is stored on their own servers (what travels),
// so it says "its own spaces", not "its own account".
export const ITSELF = {
  flat: "In FriendCorp's app, every group looks the same.",
  loud: "Out here, each one can look like itself.",
  note: "A group's members, roles, events and photos live in its own spaces on the open network, not inside one company's app. So a group can build on its own data: a site of its own, or an app made for the way it meets.",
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

// The fifth part: surf the web, together. The line itself is Breakout's
// (SURF in ../breakout/copy.ts), but where Breakout's band names kinds of
// apps, Liftoff's names kinds of groups: the part after it, "Same group,
// every app." (EVERY, below), already shows one group in app after app. The
// band shows only a few at a time as it drifts, so the first ones are the
// ones most people see, and they're mixed: close, local, by interest, around
// a creator, around work. The note under the line says the same in a
// sentence.
export const SURF_KINDS = [
  "Friends",
  "Neighborhoods",
  "Book clubs",
  "Fandoms",
  "Run clubs",
  "Open source projects",
  "Families",
  "Creator communities",
  "Co-ops",
  "Community gardens",
  "Study groups",
  "Choirs",
];
export const SURF_KINDS_NOTE =
  "From a few friends to a whole neighborhood, any group can take its members into every app that supports the standard.";

// The fourth part: moving day. The group lifts off one host's plot and lands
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

// Under "No more starting over.": what each of the four things the group's
// account holds is, for the card that opens when one of them is picked on
// the book club's cloud (Parts.tsx). Keyed by the names on the cloud
// (ONCE.made in ../breakout/copy.ts). Each says what it is, shows it in the
// book club, which is made up like everything in it, and links to where the
// docs say more. The claims follow the docs as they stand: core concepts,
// membership, roles and access, and presence and discovery.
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
    more: { href: "/docs/core-concepts/#the-group-is-an-account", label: "How the account works" },
  },
  Members: {
    text: "Who's in the group. Joining takes two records: the group writes one to let someone in, and they write one of their own to say they belong.",
    example: {
      kind: "people",
      count: 214,
      note: "Each of them joined once, and is a member in every app the club is in.",
    },
    more: { href: "/docs/membership/", label: "How membership works" },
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
    more: { href: "/docs/roles-and-access/", label: "How roles work" },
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
    more: { href: "/docs/presence-and-discovery/#rules", label: "How rules work" },
  },
};

// The two parts before the doors, one for each of the ways in, whose own
// pages aren't part of the launch. Each is borrowed from its page
// (src/content/audiences.ts), so a change there shows here too. They're a
// pair: one group in every app, and then one person's groups coming into one
// app.
//
// First, after "Surf the web, together.", which it shows, the community
// organizers' "Same group, every app.": Matchbox Coffee Shop in one app after
// another, on a phone (EveryApp.tsx). Its words, the group and the group's
// cloud are that page's, and the apps are in src/content/demo-apps.ts.
const organizers = getAudience("organizers");
if (!organizers?.apps) throw new Error('No "organizers" with apps in src/content/audiences.ts');
export const EVERY = { apps: organizers.apps, group: organizers.group, cloud: organizers.cloud };

// Then, just before the doors, the opening of the app makers' page: its
// title and lede, and the picture beside them (Squad.tsx).
const makers = getAudience("makers");
if (!makers) throw new Error('No audience "makers" in src/content/audiences.ts');
export const BRING = { title: makers.hero.title, lede: makers.hero.lede };

// Part six: the two doors, the sky over the field, under a title that asks
// people to add the standard to their app. The sky's copies the agent quick
// start (src/content/prompts.ts) and the field's goes to the proposal, which
// is the place to read first while the docs are being written
// (docs/proposal.md). It went to the docs until then. They used
// to be the two ways in, app makers and community organizers, which have
// pages of their own that aren't part of the launch.
//
// Both words are set at one size, the size at which each fills its field at
// its full stretch: EM is that width, in em, and `wdth` and `wght` are where
// a word ends up. They're measured in Roboto Flex in a browser at optical
// size 144, which the giant words are pinned to, with a hair to spare, so a
// change to a word means measuring again. EM is the same as the old doors',
// so the words are the same size they were. At rest "Agent quick start" is
// three quarters of the width and "Read the proposal" four fifths, and at
// full stretch both are at the same weight.
//
// `word` is in pieces that don't break inside: on a phone, where the words
// wrap, each piece is a line. `line` shows when a door is pointed at, and
// always on a touch screen, and `go` beside it says what the door does. The
// quick start says something else for a few seconds once it has copied, or
// if the browser didn't let it. The note under the quick start's line follows
// the prompt as it stands: it reads the docs, then asks about the app.
// The proposal's line names atproto, so the page doesn't leave it to the
// end, and follows what the proposal's page says it holds.
export const WAYS = {
  title: `Add ${site.name} to your app.`,
  em: 8.2,
  quick: {
    word: ["Agent", "quick start"],
    wdth: 86,
    wght: 880,
    line: "Copy a prompt for your AI app. It reads the docs, asks what your app does and helps you add groups to it.",
    go: "Copy the prompt",
    copied: {
      line: "Copied. Now paste it into your AI app, and it starts from the docs.",
      go: "Copied",
    },
    failed: {
      line: "Your browser didn't let it copy. The quick start page has the prompt to copy by hand.",
      go: "Couldn't copy it",
    },
  },
  proposal: {
    href: "/proposal/",
    word: ["Read the", "proposal"],
    wdth: 77,
    wght: 880,
    line: "The whole proposal: what a group is on atproto, how apps and group hosts work with one, and the draft lexicons they share.",
    go: "Start reading",
  },
  // On the paper under the doors, smaller: the prompt to read before copying
  // it, and the guide for an app that's already running.
  more: [
    { href: "/docs/quick-start/", label: "Read the prompt first" },
    { href: "/docs/build/existing-app/", label: "Already have an app?" },
  ],
} as const;

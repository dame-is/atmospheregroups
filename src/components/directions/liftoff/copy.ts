// What's written in FriendCorp's app, where the group is shut in Liftoff's
// first part. The app is the box, drawn as a window (Box.tsx): its name and
// the group's are Breakout's (its copy.ts), and the rest is here. It's an
// ordinary app with nothing wrong in it, and not much in it: tabs across its
// top, and round the word a cover picture over it, somewhere to write under
// it, the app's menu down the left and the page's actions down the right,
// all of which the word crushes as it grows (pressure.ts). Then the wording
// of the fifth part, where the group moves to another host. The rest of
// Liftoff's wording is Breakout's and Orbit's. All of it is a draft for Dame
// to rewrite.

export const APP = {
  // The tabs across the top of the window, beside the group's own.
  tabs: ["Members", "Events"],
  // Down the left, the app's menu as icons, open on the group's page. Down
  // the right, the page's actions as icons. Each is a glyph in Box.tsx.
  menu: [
    { glyph: "home" },
    { glyph: "chat" },
    { glyph: "people", on: true },
    { glyph: "calendar" },
  ],
  actions: ["plus", "share", "bell"],
  // Under the word: somewhere to write, and the button to post it.
  write: "Write something",
  post: "Post",
};

// The fifth part: moving day. The group lifts off one host's plot and lands
// on another's. The statement is set a line at a time, without its full
// stops, which are drawn in the signal mustard. The hosts are made up, and so
// is their .example domain, so no real host reads as the one being left.
// While the group stands on the first host's plot, notices go up on it one
// after the other: why a group would want to leave. The group goes, and the
// notices stay. Not every host can move a group yet, and the note says so.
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

// Under the doors, before the projects: the same group in one app after
// another, while its cloud stays put over them (Every.tsx). The apps are made
// up, each on its own .example domain, and so is everything in them. `says`
// is what each one shows, read out for anyone who can't see it.
export const EVERY = {
  title: "Same group, every app.",
  lede: "The group is its own account on the network, so any app that supports the standard can show it. Each app draws it its own way. The members, their roles and the rules come along, and nobody has to join again.",
  apps: [
    {
      key: "books",
      label: "Reading app",
      at: "books.example",
      says: "In a reading app: the club's book for Thursday, and 131 of its 214 members have finished it.",
    },
    {
      key: "calendar",
      label: "Calendar",
      at: "calendar.example",
      says: "In a calendar: book night on Thursday at 7 pm, hosted by the club, with 23 going.",
    },
    {
      key: "chat",
      label: "Chat",
      at: "chat.example",
      says: "In a chat app: the club's 214 members talking about Thursday.",
    },
    {
      key: "photos",
      label: "Photos",
      at: "photos.example",
      says: "In a photos app: the club's summer picnic, 38 photos.",
    },
  ],
} as const;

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

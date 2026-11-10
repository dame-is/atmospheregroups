// Everything the Orbit sketch shows: made-up groups, made-up walled gardens,
// the apps that orbit a group, the three doors, and the draft chapter copy.
// All names here are fictional.

export type Accent = "sky" | "field" | "coral" | "gold";

export const INK = "#16171b";
export const INK_2 = "#55565c";
export const GREY = "#9f9b92";
export const PAPER = "#f3f0e8";
export const INDOOR = "#e1ddd3";

export const ACCENT: Record<Accent, string> = {
  sky: "#2a62ee",
  field: "#0f9457",
  coral: "#ec4f33",
  gold: "#e09d06",
};

export interface GroupDef {
  name: string;
  short: string;
  members: number;
  // Dots drawn for it, before scaling to the screen. Not one dot per member.
  dots: number;
  accent: Accent;
  // Which walled garden holds it in chapter 1.
  garden: number;
  // Which way in it's for, as an index into HUBS, or -1 for none. In the
  // first Orbit's last chapter it hangs off that door; in the story version,
  // choosing it opens that page.
  hub: number;
}

export const GROUPS: GroupDef[] = [
  {
    name: "Overdue Book Club",
    short: "Overdue Book Club",
    members: 214,
    dots: 58,
    accent: "sky",
    garden: 0,
    hub: 0,
  },
  {
    name: "Matchbox Coffee Shop",
    short: "Matchbox",
    members: 52,
    dots: 30,
    accent: "field",
    garden: 1,
    hub: 1,
  },
  {
    name: "Austin Run Club",
    short: "ATX Run Club",
    members: 38,
    dots: 24,
    accent: "coral",
    garden: 2,
    hub: 0,
  },
  {
    name: "Maple Ave Tenants",
    short: "Maple Ave",
    members: 140,
    dots: 36,
    accent: "gold",
    garden: 0,
    hub: 1,
  },
  {
    name: "Hillside Parents",
    short: "Parents",
    members: 61,
    dots: 28,
    accent: "coral",
    garden: 0,
    hub: 0,
  },
  {
    name: "Tuesday Night Choir",
    short: "Choir",
    members: 45,
    dots: 26,
    accent: "sky",
    garden: 1,
    hub: 1,
  },
  {
    name: "Sam's Game Night",
    short: "Game Night",
    members: 23,
    dots: 18,
    accent: "gold",
    garden: 0,
    hub: 0,
  },
  {
    name: "Garage Synth Club",
    short: "Synth Club",
    members: 30,
    dots: 22,
    accent: "field",
    garden: 2,
    hub: -1,
  },
  {
    name: "Lake Swim Crew",
    short: "Swim Crew",
    members: 19,
    dots: 16,
    accent: "coral",
    garden: 1,
    hub: -1,
  },
];

// Groups that only form in the last chapter, out of people who had none.
export const NEW_GROUPS: { name: string; short: string; accent: Accent; hub: number }[] = [
  { name: "Night Owls Stargazing", short: "Night Owls", accent: "gold", hub: 0 },
  { name: "Corner Garden", short: "Garden", accent: "field", hub: 1 },
  { name: "Knit Night", short: "Knit Night", accent: "sky", hub: -1 },
];

export const GARDENS = [
  { name: "FriendCorp", owner: "Owned by FriendCorp" },
  { name: "WhatChat", owner: "Owned by WhatChat" },
  { name: "NextFence", owner: "Owned by NextFence" },
];

export type Glyph = "book" | "calendar" | "photo" | "chat" | "site" | "plus";

export interface AppDef {
  name: string;
  glyph: Glyph;
  // Groups it reads in chapter 5.
  links: number[];
  // Only shows up in the last chapter.
  late?: boolean;
}

export const APPS: AppDef[] = [
  { name: "Reading app", glyph: "book", links: [0, 6, 9] },
  { name: "Calendar", glyph: "calendar", links: [0, 2, 3, 4] },
  { name: "Photos", glyph: "photo", links: [0, 1, 8] },
  { name: "Chat", glyph: "chat", links: [0, 5, 7, 10] },
  { name: "Your own site", glyph: "site", links: [0, 1] },
  { name: "Your app", glyph: "plus", links: [11, 7], late: true },
];

// The three ways in: the audience pages. `intent` is how a visitor would
// say it, as an answer to START.prompt.
export const HUBS: {
  label: string;
  intent: string;
  href: string;
  path: string;
  accent: Accent;
}[] = [
  {
    label: "Friends & family",
    intent: "My friends or family",
    href: "/for/friends-and-family/",
    path: "/for/friends-and-family",
    accent: "coral",
  },
  {
    label: "Organizers",
    intent: "A community I run",
    href: "/for/organizers/",
    path: "/for/organizers",
    accent: "field",
  },
  {
    label: "App makers",
    intent: "An app I'm building",
    href: "/for/builders/",
    path: "/for/builders",
    accent: "sky",
  },
];

// In the story version's last chapter, the spot a visitor starts from: it
// opens onto the three ways in, asking what brought them.
export const START = {
  label: "Start here",
  sub: "Find your way in",
  prompt: "What brings you here?",
};

// Short on purpose: the picture carries the story. Dame has rewritten most of
// these lines; the ones still in their first wording are drafts.
// The story, in order. It opens indoors, on the old way: groups living inside
// someone else's app. Each chapter names the scene the diagram shows for it
// (see TARGETS in sim.ts). Big chapters get the display type: the opening,
// and the breakout, where the walls come down.
export const CHAPTERS: {
  kicker: string;
  title: string;
  body: string;
  scene: number;
  big?: boolean;
  readout: [string, string][];
}[] = [
  {
    kicker: "Walled gardens",
    title: "Your group is trapped in a corporation's app.",
    body: "FriendCorp doesn't want your group to leave or use other apps. They want you in their walled garden forever.",
    scene: 1,
    big: true,
    readout: [
      ["Groups", "9"],
      ["Inside an app", "9"],
      ["Ways out", "0"],
    ],
  },
  {
    kicker: "Breakout",
    title: "Your groups, set free.",
    body: "With Open Social, a group has its own account on an open network. Its data, members, and roles are owned by the people.",
    scene: 2,
    big: true,
    readout: [
      ["Groups", "9"],
      ["Own accounts", "9"],
      ["Walls", "0"],
    ],
  },
  {
    kicker: "Apps come to the group",
    title: "Any app that supports the standard can show the group.",
    body: "A reading app, a calendar, a chat, or the group's own site. You don't have to start fresh every time.",
    scene: 3,
    readout: [
      ["Group", "Overdue Book Club"],
      ["Members", "214"],
      ["Apps", "5"],
    ],
  },
  {
    kicker: "Moving",
    title: "Your group can change hosts and keep everything.",
    body: "The account, the members, and their roles stay intact. Nothing gets left behind.",
    scene: 4,
    readout: [
      ["Moved", "214 of 214"],
      ["Roles", "Kept"],
      ["Lost", "0"],
    ],
  },
  {
    kicker: "One network",
    title: "Groups controlled by people, not platforms.",
    body: "Open Social is a proposed standard, open to anyone who wants to build on it.",
    scene: 5,
    readout: [
      ["Groups", "12"],
      ["Apps", "6"],
      ["Gatekeepers", "0"],
    ],
  },
];

export const FIRST = [
  "Maya",
  "Sam",
  "Priya",
  "Jonah",
  "Ada",
  "Luis",
  "Noor",
  "Theo",
  "Ines",
  "Kofi",
  "Rosa",
  "Emil",
  "Hana",
  "Diego",
  "Wren",
  "Omar",
  "Lena",
  "Ravi",
  "June",
  "Felix",
  "Zara",
  "Milo",
  "Asha",
  "Bea",
  "Cyrus",
  "Dara",
  "Eli",
  "Fern",
  "Gus",
  "Iris",
  "Jae",
  "Kit",
  "Lark",
  "Nell",
  "Otto",
  "Pia",
  "Quinn",
  "Rhea",
  "Sol",
  "Tess",
  "Uma",
  "Vic",
  "Yara",
  "Zeke",
  "Amos",
  "Cleo",
  "Dev",
  "Esme",
];

export const LAST = "ABCDEFGHJKLMNOPRSTVWY";

// Names for Overdue Book Club's members, so hovering a dot there fits the
// group's name.
export const BOOK_CLUB_FIRST = [
  "Maya",
  "Nia",
  "Priya",
  "June",
  "Ada",
  "Noor",
  "Ines",
  "Rosa",
  "Hana",
  "Wren",
  "Lena",
  "Zara",
  "Asha",
  "Bea",
  "Fern",
  "Iris",
  "Nell",
  "Pia",
  "Rhea",
  "Tess",
  "Uma",
  "Yara",
  "Cleo",
  "Esme",
];

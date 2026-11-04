// The made-up country the Atlas direction maps, in map units. One map unit
// is one CSS pixel at zoom 1. Everything here is fictional: the land comes
// from noise (see terrain.ts) and the places are placed by hand on top.
//
// Copy is draft placeholder text for Dame to rewrite.

export type Pt = [number, number];

export const W = 2700;
export const H = 1500;
export const CELL = 300; // the lettered grid: A to I across, 1 to 5 down
export const COLS = "ABCDEFGHI";

export function gridRef([x, y]: Pt): string {
  const c = COLS[Math.max(0, Math.min(COLS.length - 1, Math.floor(x / CELL)))];
  const r = Math.max(1, Math.min(5, Math.floor(y / CELL) + 1));
  return `${c}${r}`;
}

// Relay River runs from the high country down to Firehose Bay.
export const RIVER: Pt[] = [
  [1585, 330],
  [1530, 450],
  [1450, 600],
  [1380, 730],
  [1300, 860],
  [1268, 950],
  [1300, 1060],
  [1400, 1160],
  [1510, 1222],
  [1590, 1262],
];

// The walled gardens: company apps, fenced off on the western plain.
export interface Plot {
  name: string;
  pts: Pt[];
  label: Pt;
  stuck: { at: Pt; name: string }[];
}

export const PLOTS: Plot[] = [
  {
    name: "FriendCorp",
    pts: [
      [140, 170],
      [610, 136],
      [650, 520],
      [176, 556],
    ],
    label: [395, 300],
    stuck: [
      { at: [258, 404], name: "a book club" },
      { at: [430, 448], name: "a choir" },
      { at: [540, 360], name: "the PTA" },
      { at: [300, 230], name: "a family chat" },
    ],
  },
  {
    name: "Huddleworks",
    pts: [
      [168, 650],
      [478, 628],
      [500, 900],
      [196, 924],
    ],
    label: [336, 742],
    stuck: [
      { at: [256, 840], name: "a run club" },
      { at: [404, 828], name: "a garden club" },
    ],
  },
  {
    name: "Plaza Inc.",
    pts: [
      [566, 640],
      [836, 662],
      [812, 930],
      [590, 912],
    ],
    label: [700, 742],
    stuck: [
      { at: [650, 840], name: "a rescue" },
      { at: [752, 860], name: "a league" },
    ],
  },
];

// Settlements are groups.
export interface Town {
  id: string;
  name: string;
  pop: number;
  noun: string;
  at: Pt;
  labelSide: "left" | "right" | "above" | "below";
}

export const TOWNS: Town[] = [
  {
    id: "run",
    name: "Dawn Patrol Run Club",
    pop: 38,
    noun: "runners",
    at: [944, 640],
    labelSide: "left",
  },
  {
    id: "books",
    name: "Riverside Book Club",
    pop: 214,
    noun: "members",
    at: [1306, 968],
    labelSide: "right",
  },
  {
    id: "rescue",
    name: "Harbor Wildlife Rescue",
    pop: 52,
    noun: "volunteers",
    at: [1878, 1124],
    labelSide: "above",
  },
];

// Harbors are hosts.
export const HARBORS: { id: string; name: string; at: Pt; pier: number }[] = [
  { id: "alder", name: "Port Alder", at: [1906, 1238], pier: 34 },
  { id: "kestrel", name: "Kestrel Harbor", at: [2096, 640], pier: 30 },
];

// The rescue moves from Port Alder to Kestrel Harbor, members and all.
export const SEA_ROUTE: Pt[] = [
  [1912, 1284],
  [2000, 1300],
  [2130, 1200],
  [2250, 960],
  [2220, 770],
  [2140, 670],
];

// Roads are apps. All three reach Riverside Book Club.
export interface Road {
  id: string;
  name: string;
  kind: "road" | "trail" | "path";
  pts: Pt[];
  labelAt: number; // 0 to 1 along the path, where the name sits
}

export const ROADS: Road[] = [
  {
    id: "reading",
    name: "Reading app road",
    kind: "road",
    pts: [
      [-20, 1120],
      [300, 1098],
      [640, 1070],
      [960, 1040],
      [1306, 968],
      [1480, 1040],
      [1660, 1080],
      [1878, 1124],
    ],
    labelAt: 0.56,
  },
  {
    id: "calendar",
    name: "Calendar trail",
    kind: "trail",
    pts: [
      [944, 640],
      [1060, 690],
      [1170, 790],
      [1250, 890],
      [1306, 968],
      [1262, 1110],
      [1200, 1290],
      [1170, 1520],
    ],
    labelAt: 0.66,
  },
  {
    id: "photos",
    name: "Photos path",
    kind: "path",
    pts: [
      [1306, 968],
      [1440, 900],
      [1600, 850],
      [1780, 790],
      [1960, 720],
      [2096, 640],
    ],
    labelAt: 0.3,
  },
];

// Trailheads are the ways in, one per audience.
export const TRAILHEADS: { id: string; name: string; href: string; at: Pt; note: string }[] = [
  {
    id: "friends",
    name: "Friends & family",
    href: "/for/friends-and-family/",
    at: [1150, 470],
    note: "Keep your people together when an app changes.",
  },
  {
    id: "organizers",
    name: "Organizers",
    href: "/for/organizers/",
    at: [1396, 520],
    note: "Run a club or a cause in a group you can move.",
  },
  {
    id: "builders",
    name: "Builders",
    href: "/for/builders/",
    at: [1790, 470],
    note: "Make an app that works with groups people already have.",
  },
];

// The survey mark on the summit is the standard. Its spot is found from the
// terrain (the highest point near here).
export const SUMMIT_NEAR: Pt = [1560, 240];

// The stops the camera visits, in order. On a wide screen the camera fits
// frame (x0, y0, x1, y1) beside the card, and the card's leader line points
// at focus. On a phone it centers mfocus (or focus) at zoom mzoom.
export type SymbolKind = "garden" | "country" | "town" | "road" | "harbor" | "trailhead" | "survey";

export interface StopLink {
  href: string;
  label: string;
  note?: string;
}

export interface Stop {
  id: string;
  legend?: { name: string; means: string; symbol: SymbolKind };
  title: string;
  body: string;
  meta: string[];
  links?: StopLink[];
  focus: Pt;
  frame: [number, number, number, number];
  side: "left" | "right";
  mzoom: number;
  mfocus?: Pt;
}

export const STOPS: Stop[] = [
  {
    id: "overview",
    title: "Open country",
    body: "A field guide to groups on the open social web.",
    meta: [],
    focus: [1200, 750],
    frame: [0, 0, W, H],
    side: "right",
    mzoom: 0,
  },
  {
    id: "gardens",
    legend: { name: "Walled garden", means: "one company's app", symbol: "garden" },
    title: "The walled gardens",
    body: "Most groups today live inside one company's app. FriendCorp owns the land, the fence and the member list. Leaving means starting over.",
    meta: ["Private land", "No through road"],
    focus: [646, 330],
    frame: [110, 90, 880, 950],
    side: "right",
    mzoom: 0.62,
    mfocus: [420, 470],
  },
  {
    id: "country",
    legend: { name: "Open country", means: "the open network", symbol: "country" },
    title: "Open country",
    body: "Past the fences is the atmosphere, the open network that Bluesky and many other apps are built on. Nobody owns it, and anyone can build here.",
    meta: ["Open to all"],
    focus: [1120, 780],
    frame: [760, 360, 1760, 1240],
    side: "left",
    mzoom: 0.58,
    mfocus: [1150, 760],
  },
  {
    id: "towns",
    legend: { name: "Settlement", means: "a group", symbol: "town" },
    title: "Groups are settlements",
    body: "On Open Social a group has its own account and its own home on the network. Its members and roles live there, not inside an app.",
    meta: ["3 settlements", "304 people"],
    focus: [1306, 968],
    frame: [860, 560, 1900, 1280],
    side: "left",
    mzoom: 0.57,
    mfocus: [1360, 930],
  },
  {
    id: "roads",
    legend: { name: "Road or trail", means: "an app", symbol: "road" },
    title: "Apps are the roads in",
    body: "A reading app, a calendar and a photo app all lead to Riverside Book Club. Whichever road you take, you reach the same 214 members with the same roles.",
    meta: ["3 roads", "1 group"],
    focus: [1306, 968],
    frame: [1040, 740, 1720, 1170],
    side: "left",
    mzoom: 0.95,
  },
  {
    id: "harbors",
    legend: { name: "Harbor", means: "a host", symbol: "harbor" },
    title: "Hosts are harbors",
    body: "Every group is based at a host, the server that keeps its data. When it wants a new harbor it can move, and all 52 volunteers come along.",
    meta: ["Port Alder", "to Kestrel Harbor"],
    focus: [1906, 1238],
    frame: [1700, 560, 2340, 1340],
    side: "left",
    mzoom: 0.6,
    mfocus: [2040, 960],
  },
  {
    id: "trailheads",
    legend: { name: "Trailhead", means: "a way in", symbol: "trailhead" },
    title: "Pick a trailhead",
    body: "Three ways up, depending on who you are.",
    meta: ["3 trails", "1 summit"],
    links: TRAILHEADS.map((t) => ({ href: t.href, label: t.name, note: t.note })),
    focus: [1396, 520],
    frame: [1110, 170, 1840, 560],
    side: "left",
    mzoom: 0.7,
    mfocus: [1460, 420],
  },
  {
    id: "standard",
    legend: { name: "Survey mark", means: "the standard", symbol: "survey" },
    title: "The standard",
    body: "Open Social is a proposed open standard for groups on atproto. Anyone can read it, build an app on it or run a host.",
    meta: ["Lexicon Peak"],
    links: [
      { href: "/docs/", label: "Read the docs" },
      { href: "/reference/lexicons/", label: "Browse the lexicons" },
    ],
    focus: [1560, 240],
    frame: [1330, 80, 1770, 430],
    side: "right",
    mzoom: 1,
  },
];

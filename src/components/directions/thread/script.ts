// The conversation that tells the story. No Boys Book Club and everyone in
// it are made up, and so are FriendCorp and the apps. Sketch copy, for Dame to
// rewrite.
//
// `beat` is how far you scroll, in beats, before an item arrives. Items with a
// beat of 0 are already there when the page opens. `typing` shows a typing
// bubble for the last part of that scroll first.

export type PersonId = "maya" | "sam" | "priya" | "jonah" | "lena" | "you";

export interface Person {
  name: string;
  initial: string;
  bg: string;
  fg: string;
}

export const PEOPLE: Record<PersonId, Person> = {
  maya: { name: "Maya", initial: "M", bg: "#ff9274", fg: "#4a1405" },
  sam: { name: "Nia", initial: "N", bg: "#ffd166", fg: "#4a3300" },
  priya: { name: "Priya", initial: "P", bg: "#86d38c", fg: "#0d3b17" },
  jonah: { name: "June", initial: "J", bg: "#97bcff", fg: "#0c2a66" },
  lena: { name: "Lena", initial: "L", bg: "#d3abff", fg: "#3a1066" },
  you: { name: "You", initial: "Y", bg: "#1d5ee0", fg: "#ffffff" },
};

export const MEMBER_COUNT = 214;

export type AppId = "almanac" | "shutterbox" | "dogear" | "porch";

export const APPS: Record<AppId, { name: string; kind: string; color: string; glyph: string }> = {
  almanac: { name: "Almanac", kind: "Event", color: "#f2793d", glyph: "A" },
  shutterbox: { name: "Shutterbox", kind: "Album", color: "#2f9e5b", glyph: "S" },
  dogear: { name: "Dog-ear", kind: "Reading list", color: "#d99a0b", glyph: "D" },
  porch: { name: "Porch", kind: "Public page", color: "#2f72e6", glyph: "P" },
};

export type Reaction = { icon: ReactionIcon; count: number };
export type ReactionIcon = "heart" | "smile" | "sad" | "sun";

export type Card = "link" | "event" | "photos" | "list" | "site" | "standard";

interface Base {
  id: string;
  beat: number;
  typing?: boolean;
  // How many beats of typing come before it arrives, if not the default.
  typeLead?: number;
}

export interface Msg extends Base {
  kind: "msg";
  from: PersonId;
  time: string;
  text?: string;
  big?: boolean;
  card?: Card;
  reactions?: Reaction[];
}

export interface Line extends Base {
  kind: "date" | "system";
  text: string;
  icon?: "pin" | "apps";
}

export interface Special extends Base {
  kind: "start" | "ad" | "nudge" | "terms" | "move";
}

export type Item = Msg | Line | Special;

const msg = (
  id: string,
  beat: number,
  from: PersonId,
  time: string,
  text: string,
  extra: Partial<Msg> = {},
): Msg => ({ id, beat, kind: "msg", from, time, text, ...extra });

export const SCRIPT: Item[] = [
  // 1. Inside FriendCorp.
  { id: "start", beat: 0, kind: "start" },
  { id: "d-tue", beat: 0, kind: "date", text: "Tuesday" },
  msg(
    "m1",
    0,
    "maya",
    "19:02",
    "Next month is The Overstory. I left six copies at the library desk under my name.",
  ),
  msg(
    "m2",
    0.8,
    "sam",
    "19:05",
    "Did the reminder for Thursday go out? Four people said they never saw it.",
    { typing: true, typeLead: 0.8 },
  ),
  { id: "ad", beat: 1.3, kind: "ad" },
  msg("m3", 1.1, "maya", "19:09", "I posted it twice.", { typing: true }),
  { id: "nudge", beat: 1.1, kind: "nudge" },
  msg("m4", 1.1, "priya", "19:12", "I barely see this group anymore. Mostly lamp ads.", {
    typing: true,
    reactions: [{ icon: "smile", count: 6 }],
  }),
  { id: "terms", beat: 1.3, kind: "terms" },
  msg("m5", 1.1, "jonah", "19:15", "Wait. Our photos?", { big: true }),
  msg("m6", 1, "you", "19:16", "Can we just leave?", { big: true }),
  msg("m7", 1.2, "maya", "19:17", "We'd lose everyone. And nine years of photos.", {
    typing: true,
    reactions: [{ icon: "sad", count: 9 }],
  }),

  // 2. A link.
  msg("m8", 1.3, "lena", "19:20", "Not if the club has its own account. Look at this.", {
    typing: true,
  }),
  msg("m9", 1.1, "lena", "19:20", "", { card: "link" }),
  msg(
    "m10",
    1.4,
    "sam",
    "19:22",
    "So the club holds the account? Not Maya, not FriendCorp. The club.",
    {
      typing: true,
    },
  ),
  msg(
    "m11",
    1.1,
    "lena",
    "19:23",
    "Yes. Apps come to the group. The group doesn't live inside any one of them.",
  ),
  msg("m12", 1, "jonah", "19:23", "And the photos?"),
  msg("m13", 1.1, "lena", "19:24", "They come with it. Same people, same history.", {
    typing: true,
  }),
  msg("m14", 1.2, "maya", "19:26", "Okay. Let's move.", {
    typing: true,
    big: true,
    reactions: [{ icon: "heart", count: 14 }],
  }),

  // 3. The move.
  { id: "move", beat: 1.6, kind: "move" },

  // 4. Apps come to the group.
  { id: "d-wed", beat: 2.4, kind: "date", text: "Wednesday" },
  msg(
    "m15",
    1.1,
    "priya",
    "08:14",
    "It's all still here. Even the photo of Nia's dog eating chapter four.",
    { typing: true, reactions: [{ icon: "smile", count: 11 }] },
  ),
  msg("m16", 1.2, "sam", "08:20", "I put Thursday in Almanac. It already knew who's in the club.", {
    typing: true,
  }),
  msg("m17", 1.2, "sam", "08:20", "", { card: "event" }),
  msg(
    "m18",
    1.4,
    "priya",
    "09:02",
    "October's photos are up in Shutterbox. I didn't invite anyone, the group was already there.",
    { typing: true },
  ),
  msg("m19", 1.1, "priya", "09:02", "", { card: "photos" }),
  msg("m20", 1.4, "jonah", "12:40", "Started next year's list in Dog-ear. Vote by Friday.", {
    typing: true,
  }),
  msg("m21", 1.1, "jonah", "12:41", "", { card: "list" }),
  msg(
    "m22",
    1.4,
    "lena",
    "18:05",
    "And we have our own page now, for people looking for a book club.",
    {
      typing: true,
    },
  ),
  msg("m23", 1.1, "lena", "18:05", "", { card: "site" }),
  msg(
    "m24",
    1.4,
    "maya",
    "18:30",
    "I'm still admin in every one of these. I set the roles up once.",
    {
      typing: true,
    },
  ),
  {
    id: "s-apps",
    beat: 1,
    kind: "system",
    icon: "apps",
    text: "One group in four apps. Same 214 members, same roles.",
  },
  msg("m25", 1.1, "you", "18:31", "And if one of these apps goes bad?"),
  msg("m26", 1.2, "lena", "18:33", "We stop using it. The group stays where it is.", {
    typing: true,
    big: true,
    reactions: [{ icon: "heart", count: 18 }],
  }),

  // 5. The ending. Maya's message is what the pin bar holds.
  msg("m27", 1.4, "maya", "18:40", "For anyone who asks how we did it.", {
    typing: true,
    card: "standard",
  }),
  msg(
    "m28",
    1.5,
    "lena",
    "18:41",
    "Want this for your own group? Tell me who you are and I'll send you the right page.",
    { typing: true },
  ),
];

// FriendCorp gets worse the longer you stay: at each of these beats one more
// ad, upsell or nag turns up around the chat (see FriendCorpChrome). The last
// arrives a while before the move, and the move clears them all away.
export const DECAY_AT = [0.6, 1.6, 3.4, 5.6, 7.4, 9.6, 12];

// Scroll left over after the last message, so the ending can sit still.
export const END_DWELL = 1.6;

// Where each item arrives and starts typing, in beats.
export interface Timed {
  item: Item;
  at: number;
  typeFrom: number | null;
}

export function timeline(items: Item[]): { timed: Timed[]; total: number } {
  let at = 0;
  const timed = items.map((item) => {
    at += item.beat;
    const lead = item.typeLead ?? Math.min(0.55, item.beat * 0.5);
    const typeFrom = item.typing ? at - lead : null;
    return { item, at, typeFrom };
  });
  return { timed, total: at + END_DWELL };
}

// The quick replies at the end: the three doors.
export interface Door {
  slug: "friends-and-family" | "organizers" | "builders";
  chip: string;
  said: string;
  reply: string;
}

export const DOORS: Door[] = [
  {
    slug: "friends-and-family",
    chip: "Friends & family",
    said: "Mine's friends and family.",
    reply: "Then start here. It walks through a group a lot like ours.",
  },
  {
    slug: "organizers",
    chip: "Organizers",
    said: "I organize a community group.",
    reply: "You'll want this one. It's written for people who run groups.",
  },
  {
    slug: "builders",
    chip: "App makers",
    said: "I make apps.",
    reply: "This is the page for app makers. The standard is pinned up top, too.",
  },
];

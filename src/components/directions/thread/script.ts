// The conversation that tells the story. Overdue Book Club and everyone in
// it are made up, and so are FriendCorp and the apps. Sketch copy, for Dame to
// rewrite.
//
// The chat plays on its own, like watching a group chat happen. Each item
// waits a moment after the one before it (long enough to read that one),
// then, if it's typed, shows a typing bubble for a moment before it arrives.
// `after` and `typing` override those, in seconds. The first item is there
// when the page opens.

export type PersonId = "maya" | "nia" | "priya" | "june" | "lena" | "you";

export interface Person {
  name: string;
  initial: string;
  bg: string;
  fg: string;
}

export const PEOPLE: Record<PersonId, Person> = {
  maya: { name: "Maya", initial: "M", bg: "#ff9274", fg: "#4a1405" },
  nia: { name: "Nia", initial: "N", bg: "#ffd166", fg: "#4a3300" },
  priya: { name: "Priya", initial: "P", bg: "#86d38c", fg: "#0d3b17" },
  june: { name: "June", initial: "J", bg: "#97bcff", fg: "#0c2a66" },
  lena: { name: "Lena", initial: "L", bg: "#d3abff", fg: "#3a1066" },
  you: { name: "You", initial: "Y", bg: "#1d5ee0", fg: "#ffffff" },
};

export const MEMBER_COUNT = 214;

// FriendCorp doesn't support the standard, so the club can't bring its member
// list out: it starts again, and people join the new group one by one. This
// is how many have by the morning after, half the club.
export const JOINED_COUNT = 107;

export type AppId = "almanac" | "shutterbox";

export const APPS: Record<AppId, { name: string; kind: string; color: string; glyph: string }> = {
  almanac: { name: "Almanac", kind: "Event", color: "#f2793d", glyph: "A" },
  shutterbox: { name: "Shutterbox", kind: "Album", color: "#2f9e5b", glyph: "S" },
};

export type Reaction = { icon: ReactionIcon; count: number };
export type ReactionIcon = "heart" | "smile" | "sad" | "sun";

export type Card = "link" | "event" | "photos" | "standard" | "doors";

interface Base {
  id: string;
  // Seconds after the item before it arrives, before this one starts.
  after?: number;
  // Whether it's typed first, or for how many seconds.
  typing?: boolean | number;
}

export interface Msg extends Base {
  kind: "msg";
  from: PersonId;
  time: string;
  text?: string;
  // Set large. A line break in a big line's text is kept.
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
  kind: "ad" | "terms" | "move";
}

export type Item = Msg | Line | Special;

const msg = (
  id: string,
  from: PersonId,
  time: string,
  text: string,
  extra: Partial<Msg> = {},
): Msg => ({ id, kind: "msg", from, time, text, typing: true, ...extra });

export const SCRIPT: Item[] = [
  // 1. Inside FriendCorp, where the group is getting lost.
  { id: "d-tue", kind: "date", text: "Tuesday" },
  msg("m1", "maya", "19:02", "Thursday at 7. We're on part one of The Overstory.", {
    after: 0,
    typing: false,
  }),
  { id: "ad", kind: "ad", after: 1.2 },
  msg("m2", "nia", "19:05", "Four people never saw the last reminder."),
  { id: "terms", kind: "terms" },
  msg("m3", "june", "19:09", "Wait. Our photos?", { big: true }),
  msg("m4", "you", "19:10", "Can we just leave?", { big: true }),
  msg("m5", "maya", "19:11", "And start over? We did that in 2016, when the forum shut down.", {
    reactions: [{ icon: "sad", count: 9 }],
  }),
  msg(
    "m6",
    "lena",
    "19:12",
    "We'd have to. FriendCorp won't let the member list out. But give the club its own account and this is the last time.",
    { card: "link" },
  ),
  msg("m7", "maya", "19:14", "Okay. One last move.", {
    big: true,
    reactions: [{ icon: "heart", count: 14 }],
  }),

  // 2. The move. Nothing comes out of FriendCorp with them: the club starts
  // again, as a group with an account of its own.
  { id: "move", kind: "move", after: 1.2 },

  // 3. The new group, out in the open, the morning after. People are still
  // joining and the photos are the ones somebody saved. What's different is
  // that other apps can read this group, so it's the last time they start over.
  { id: "d-wed", kind: "date", text: "Wednesday", after: 2 },
  msg(
    "m8",
    "priya",
    "08:14",
    `${JOINED_COUNT} of us joined overnight. I'm texting the other half.`,
    {
      reactions: [{ icon: "smile", count: 11 }],
    },
  ),
  msg("m9", "nia", "08:20", "Thursday's in Almanac now. It already knew who's in the club.", {
    card: "event",
  }),
  msg(
    "m10",
    "june",
    "09:02",
    "I saved what photos I could. They're in Shutterbox now, Nia's dog eating chapter four included.",
    {
      card: "photos",
    },
  ),
  msg(
    "m11",
    "you",
    "09:05",
    "What if one of these gets bought by a billionaire, or fills up with ads?",
  ),
  msg("m12", "lena", "09:06", "We stop using it.\nThe group stays.", {
    big: true,
    reactions: [{ icon: "heart", count: 18 }],
  }),
  msg("m12b", "maya", "09:08", "Good. I'm not starting over a third time."),

  // 4. The ending. Maya's message is what the pin bar holds. Then the members
  // think of other groups they know, one for each audience page, and Lena
  // shares those pages. Nobody in the chat speaks to the reader: the ways in
  // are links members send each other, there to follow like any other.
  msg("m13", "maya", "09:10", "For anyone who asks how we did it.", { card: "standard" }),
  msg("m14", "june", "09:12", "My sister wants this for the family chat."),
  msg("m15", "nia", "09:13", "Matchbox Coffee asked me too, for their regulars."),
  msg("m16", "priya", "09:15", "And my brother wants run clubs in his running app."),
  msg("m17", "lena", "09:16", "There's a page for each of them.", { card: "doors" }),
];

// How long a reader needs with an item before the next one starts, in seconds.
function readFor(item: Item) {
  switch (item.kind) {
    case "msg": {
      const words = item.text ? item.text.split(/\s+/).length : 0;
      return Math.min(2.2, Math.max(0.8, 0.3 + words * 0.17)) + (item.card ? 1.8 : 0);
    }
    case "date":
      return 0.4;
    case "ad":
      return 1.2;
    case "terms":
      return 1.8;
    case "move":
      return 2;
    default:
      return 1.4;
  }
}

function typeFor(item: Item) {
  if (item.kind !== "msg" || !item.typing) return 0;
  if (typeof item.typing === "number") return item.typing;
  return Math.min(1.1, Math.max(0.6, 0.4 + (item.text?.length ?? 0) * 0.012));
}

// When each item starts (typing, or arriving if it isn't typed) and arrives,
// in seconds from the start.
export interface Timed {
  item: Item;
  start: number;
  at: number;
}

export function timeline(items: Item[]): Timed[] {
  let at = 0;
  return items.map((item, i) => {
    const start = i === 0 ? 0 : at + (item.after ?? readFor(items[i - 1]));
    at = start + typeFor(item);
    return { item, start, at };
  });
}

// FriendCorp gets worse the longer you stay: at each of these shares of the
// time before the move, one more ad, upsell or nag turns up around the chat
// (see FriendCorpChrome). The move clears them all away.
export const DECAY_SHARES = [0.06, 0.18, 0.32, 0.46, 0.6, 0.74, 0.86];

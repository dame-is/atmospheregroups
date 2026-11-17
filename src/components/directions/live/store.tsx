"use client";

// One group, one state. Every app world on the page reads the same group, so
// they all read from this store: a change made in one app shows up in the
// others the next time you look. All data here is made up and lives in the
// browser.

import {
  createContext,
  type Dispatch,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";

export type AppId = "dogear" | "murmur" | "daybreak" | "matinee" | "albedo";
export type WorldId = AppId | "open";
export type Role = "admin" | "moderator" | "member";

// In the switcher's order. The reading app comes first: it's where the
// group lands when it leaves FriendCorp.
export const APPS: AppId[] = ["dogear", "murmur", "daybreak", "matinee", "albedo"];
export const WORLDS: WorldId[] = [...APPS, "open"];

export const WORLD: Record<WorldId, { name: string; kind: string }> = {
  dogear: { name: "Dogear", kind: "books" },
  murmur: { name: "Murmur", kind: "chat" },
  daybreak: { name: "Daybreak", kind: "events" },
  matinee: { name: "Matinee", kind: "films" },
  albedo: { name: "Albedo", kind: "photos" },
  open: { name: "Atmospheric Groups", kind: "the standard" },
};

export interface Host {
  id: string;
  name: string;
  domain: string;
  place: string;
}

export const HOSTS: Host[] = [
  { id: "meadow", name: "Meadow", domain: "pds.meadow.example", place: "Oslo" },
  { id: "cedar", name: "Cedar", domain: "pds.cedar.example", place: "Montréal" },
  { id: "tidewater", name: "Tidewater", domain: "pds.tidewater.example", place: "Lisbon" },
];

export function hostOf(id: string) {
  return HOSTS.find((h) => h.id === id) ?? HOSTS[0];
}

export const GROUP = {
  name: "Overdue Book Club",
  did: "did:plc:rvbk7q2m4xz6tyl3hcw5np",
  shortDid: "did:plc:rvbk7q…5np",
  walledId: "friendcorp.com/groups/88213",
};

export interface Person {
  id: string;
  name: string;
  color: string;
  role: Role;
  you?: boolean;
  fresh?: number;
}

export interface ChatLine {
  id: string;
  kind: "msg" | "sys";
  by: string;
  text: string;
  time: string;
  photo?: number;
}

export interface Photo {
  id: string;
  scene: number;
  title: string;
  by: string;
  fresh?: number;
}

export interface Film {
  id: string;
  title: string;
  year: number;
  // The book it's from.
  book: string;
  // How many members logged it, and their average rating out of five.
  logs: number;
  rating: number;
  // Which poster in art.tsx.
  poster: number;
}

export interface Pick {
  id: string;
  title: string;
  author: string;
  votes: number;
  cover: string;
  ink: string;
}

export type Kind = "record" | "call" | "app record" | "migration" | "app";

export interface LogEntry {
  id: string;
  kind: Kind;
  op?: "create" | "update" | "delete";
  nsid: string;
  detail: string;
  by: string;
  time: string;
  // How many records one line stands for, when it's more than one.
  n?: number;
}

// The last thing written: the guide line confirms it for a moment.
export interface Receipt {
  key: number;
  title: string;
  entries: LogEntry[];
  first?: boolean;
}

export interface State {
  seq: number;
  walled: boolean;
  outside: number;
  people: Person[];
  hidden: { total: number; admins: number; moderators: number };
  chat: ChatLine[];
  going: string[];
  goingBase: number;
  photos: Photo[];
  photoTotal: number;
  picks: Pick[];
  myVote: string | null;
  films: Film[];
  myLogs: string[];
  records: number;
  hostId: string;
  move: { phase: "idle" | "moving" | "done"; from: string; to: string };
  moves: number;
  left: Record<AppId, boolean>;
  log: LogEntry[];
  changes: number;
  receipt: Receipt | null;
  suggestions: string[];
}

const COLORS = ["#ff7a59", "#2fae6b", "#4f8dff", "#e8a400", "#a66bff", "#16b3a4", "#ff6f9c"];

// Six photos from the summer picnic. The scene numbers pick a picture in art.tsx.
const PHOTO_TITLES = [
  "The river at golden hour",
  "Blanket, books and scones",
  "Lanterns after the swap",
  "The big field",
  "Shelf in room 2",
  "Fog on the footbridge",
  "Sunset from the bridge",
];

const NEW_SCENES = [6, 3, 0, 2, 5, 1, 4];

const initial: State = {
  seq: 0,
  walled: true,
  outside: 0,
  people: [
    { id: "mara", name: "Mara Ellison", color: "#ff7a59", role: "admin" },
    { id: "you", name: "You", color: "#14161c", role: "admin", you: true },
    { id: "priya", name: "Priya Raman", color: "#4f8dff", role: "moderator" },
    { id: "jonah", name: "June Abebe", color: "#e8a400", role: "moderator" },
    { id: "sam", name: "Nia Okafor", color: "#a66bff", role: "member" },
    { id: "ada", name: "Ada Lindqvist", color: "#16b3a4", role: "member" },
  ],
  hidden: { total: 208, admins: 1, moderators: 0 },
  chat: [
    {
      id: "c1",
      kind: "msg",
      by: "mara",
      text: "Chapter 9 on Thursday. Bring a tree fact.",
      time: "9:40",
    },
    {
      id: "c3",
      kind: "msg",
      by: "ada",
      text: "Tree fact: a whole grove of aspens can share one root.",
      time: "9:47",
    },
    { id: "c4", kind: "msg", by: "sam", text: "Save me a seat by the window?", time: "9:51" },
  ],
  going: ["mara", "priya", "jonah", "ada"],
  goingBase: 19,
  photos: [0, 3, 1, 2, 4, 5].map((scene, i) => ({
    id: `ph${scene}`,
    scene,
    title: PHOTO_TITLES[scene],
    by: ["priya", "mara", "sam", "jonah", "ada", "priya"][i],
  })),
  photoTotal: 38,
  picks: [
    {
      id: "piranesi",
      title: "Piranesi",
      author: "Susanna Clarke",
      votes: 41,
      cover: "#1f4e5f",
      ink: "#f1e6c8",
    },
    {
      id: "sweetgrass",
      title: "Braiding Sweetgrass",
      author: "Robin Wall Kimmerer",
      votes: 37,
      cover: "#c9a227",
      ink: "#2a2017",
    },
    {
      id: "lefthand",
      title: "The Left Hand of Darkness",
      author: "Ursula K. Le Guin",
      votes: 29,
      cover: "#7a2e24",
      ink: "#f3ead6",
    },
  ],
  myVote: null,
  films: [
    {
      id: "arrival",
      title: "Arrival",
      year: 2016,
      book: "Story of Your Life",
      logs: 61,
      rating: 4.5,
      poster: 0,
    },
    {
      id: "littlewomen",
      title: "Little Women",
      year: 2019,
      book: "Little Women",
      logs: 88,
      rating: 4.2,
      poster: 1,
    },
    {
      id: "annihilation",
      title: "Annihilation",
      year: 2018,
      book: "Annihilation",
      logs: 47,
      rating: 3.8,
      poster: 2,
    },
    {
      id: "remains",
      title: "The Remains of the Day",
      year: 1993,
      book: "The Remains of the Day",
      logs: 39,
      rating: 4.1,
      poster: 3,
    },
    {
      id: "neverletmego",
      title: "Never Let Me Go",
      year: 2010,
      book: "Never Let Me Go",
      logs: 33,
      rating: 3.6,
      poster: 4,
    },
  ],
  myLogs: [],
  records: 1284,
  hostId: "meadow",
  move: { phase: "idle", from: "meadow", to: "meadow" },
  moves: 0,
  left: { dogear: false, murmur: false, daybreak: false, matinee: false, albedo: false },
  log: [],
  changes: 0,
  receipt: null,
  suggestions: ["Rosa Diaz", "Tess Park", "Ines Moreau", "Kemi Mensah"],
};

export type Action =
  | { type: "outside" }
  | { type: "inside" }
  | { type: "invite"; name: string }
  | { type: "role"; id: string; role: Role }
  | { type: "say"; text: string }
  | { type: "rsvp" }
  | { type: "photo" }
  | { type: "vote"; id: string }
  | { type: "log"; id: string }
  | { type: "leave"; app: AppId }
  | { type: "return"; app: AppId }
  | { type: "move"; to: string }
  | { type: "moved" }
  | { type: "settle" };

function clock() {
  return new Date().toLocaleTimeString("en-GB", { hour12: false });
}

function chatTime() {
  const d = new Date();
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
}

// A made-up DID for a made-up person, stable for a given name.
export function fakeDid(name: string) {
  const abc = "abcdefghijklmnopqrstuvwxyz234567";
  let h = 2166136261;
  for (const ch of name) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  let out = "";
  for (let i = 0; i < 6; i++) out += abc[(h >>> (i * 5)) & 31];
  return `did:plc:${out}…`;
}

export function firstName(p: Person) {
  return p.you ? "You" : p.name.split(" ")[0];
}

export function person(s: State, id: string) {
  return s.people.find((p) => p.id === id);
}

export function memberTotal(s: State) {
  return s.people.length + s.hidden.total;
}

export function roleCounts(s: State) {
  const admins = s.people.filter((p) => p.role === "admin").length + s.hidden.admins;
  const moderators = s.people.filter((p) => p.role === "moderator").length + s.hidden.moderators;
  return { admins, moderators };
}

export function goingCount(s: State) {
  return s.goingBase + s.going.length;
}

type Entry = Omit<LogEntry, "id" | "time">;

// Write a change: add it to the log, count it, and keep it as the last
// receipt.
function write(
  s: State,
  title: string,
  entries: Entry[],
  extra: Partial<State> = {},
  receipt: Partial<Receipt> = {},
): State {
  const seq = s.seq + 1;
  const time = clock();
  const logged = entries.map((e, i) => ({ ...e, id: `${seq}-${i}`, time }));
  return {
    ...s,
    ...extra,
    seq,
    log: [...[...logged].reverse(), ...s.log].slice(0, 24),
    changes: s.changes + 1,
    receipt: { key: seq, title, entries: logged, ...receipt },
  };
}

function join(s: State, name: string): State {
  const seq = s.seq + 1;
  const id = `p${seq}`;
  const newcomer: Person = {
    id,
    name,
    color: COLORS[(s.people.length + seq) % COLORS.length],
    role: "member",
    fresh: seq,
  };
  const first = name.split(" ")[0];
  const did = fakeDid(name);
  const entries: Entry[] = [
    {
      kind: "record",
      op: "create",
      nsid: "org.atmosphericgroups.membership",
      detail: `rkey ${did}  roles [member]`,
      by: "the group",
    },
    {
      kind: "record",
      op: "create",
      nsid: "community.lexicon.calendar.rsvp",
      detail: `in ${first}'s repo  status going`,
      by: first,
    },
  ];
  entries.unshift({
    kind: "call",
    nsid: "org.atmosphericgroups.createInvite",
    detail: `invitee ${did}`,
    by: "you",
  });
  return write(s, `You invited ${first}. ${first} joined.`, entries, {
    people: [s.people[0], s.people[1], newcomer, ...s.people.slice(2)],
    chat: [...s.chat, { id: `c${seq}`, kind: "sys", by: id, text: "joined", time: chatTime() }],
    going: [...s.going, id],
    records: s.records + 1,
    suggestions: s.suggestions.filter((n) => n !== name),
  });
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "outside": {
      if (!s.walled) return s;
      if (s.outside > 0) return { ...s, walled: false, outside: s.outside + 1 };
      return write(
        s,
        "The group has its own account now",
        [
          {
            kind: "record",
            op: "create",
            nsid: "org.atmosphericgroups.declaration",
            detail: `rkey self  marks ${GROUP.shortDid} as a group`,
            by: "the group",
          },
          {
            kind: "record",
            op: "create",
            nsid: "org.atmosphericgroups.membership",
            detail: `× ${memberTotal(s)}  one per member, with roles`,
            by: "the group",
            n: memberTotal(s),
          },
        ],
        { walled: false, outside: 1 },
        { first: true },
      );
    }
    case "inside":
      return s.walled ? s : { ...s, walled: true, receipt: null };
    case "invite": {
      const name = a.name.trim().replace(/\s+/g, " ").slice(0, 40);
      if (!name || s.walled) return s;
      return join(s, name);
    }
    case "role": {
      const p = person(s, a.id);
      if (!p || p.you || p.role === a.role) return s;
      const first = firstName(p);
      const text = a.role === "member" ? "is a member again" : `is now a ${a.role}`;
      return write(
        s,
        `${first} ${text}`,
        [
          {
            kind: "record",
            op: "update",
            nsid: "org.atmosphericgroups.membership",
            detail: `rkey ${fakeDid(p.name)}  roles [${a.role}]`,
            by: "you",
          },
        ],
        {
          people: s.people.map((x) => (x.id === a.id ? { ...x, role: a.role } : x)),
          chat: [...s.chat, { id: `c${s.seq + 1}`, kind: "sys", by: p.id, text, time: chatTime() }],
        },
      );
    }
    case "say": {
      const text = a.text.trim().slice(0, 160);
      if (!text) return s;
      return write(
        s,
        "Message sent",
        [
          {
            kind: "app record",
            op: "create",
            nsid: "com.example.murmur.message",
            detail: `Murmur's own record  "${text.length > 24 ? `${text.slice(0, 24)}…` : text}"`,
            by: "you",
          },
        ],
        {
          chat: [
            ...s.chat,
            { id: `c${s.seq + 1}`, kind: "msg", by: "you", text, time: chatTime() },
          ],
        },
      );
    }
    case "rsvp": {
      const going = s.going.includes("you");
      return write(
        s,
        going ? "You're not going after all" : "You're going on Thursday",
        [
          {
            kind: "record",
            op: going ? "delete" : "create",
            nsid: "community.lexicon.calendar.rsvp",
            detail: going ? "in your repo  12 Nov meeting" : "in your repo  status going",
            by: "you",
          },
        ],
        { going: going ? s.going.filter((x) => x !== "you") : [...s.going, "you"] },
      );
    }
    case "photo": {
      const seq = s.seq + 1;
      const added = s.photos.filter((p) => p.by === "you").length;
      const scene = NEW_SCENES[added % NEW_SCENES.length];
      const title = added === 0 ? PHOTO_TITLES[6] : `${PHOTO_TITLES[scene]}, again`;
      return write(
        s,
        "Photo added to Summer picnic",
        [
          {
            kind: "app record",
            op: "create",
            nsid: "com.example.albedo.photo",
            detail: "Albedo's own record  image 1.2 MB",
            by: "you",
          },
        ],
        {
          photos: [{ id: `ph${seq}x`, scene, title, by: "you", fresh: seq }, ...s.photos].slice(
            0,
            9,
          ),
          photoTotal: s.photoTotal + 1,
          chat: [
            ...s.chat,
            {
              id: `c${seq}`,
              kind: "sys",
              by: "you",
              text: "added a photo",
              time: chatTime(),
              photo: scene,
            },
          ],
        },
      );
    }
    case "vote": {
      if (s.myVote === a.id) return s;
      const pick = s.picks.find((p) => p.id === a.id);
      if (!pick) return s;
      return write(
        s,
        `You voted for ${pick.title}`,
        [
          {
            kind: "app record",
            op: s.myVote ? "update" : "create",
            nsid: "com.example.dogear.vote",
            detail: `Dogear's own record  "${pick.title}"`,
            by: "you",
          },
        ],
        {
          myVote: a.id,
          picks: s.picks.map((p) => ({
            ...p,
            votes: p.votes + (p.id === a.id ? 1 : 0) - (p.id === s.myVote ? 1 : 0),
          })),
        },
      );
    }
    case "log": {
      const film = s.films.find((f) => f.id === a.id);
      if (!film) return s;
      const had = s.myLogs.includes(a.id);
      return write(
        s,
        had ? `Took ${film.title} off your diary` : `You logged ${film.title}`,
        [
          {
            kind: "app record",
            op: had ? "delete" : "create",
            nsid: "com.example.matinee.log",
            detail: `Matinee's own record  "${film.title}"`,
            by: "you",
          },
        ],
        {
          myLogs: had ? s.myLogs.filter((x) => x !== a.id) : [...s.myLogs, a.id],
          films: s.films.map((f) => (f.id === a.id ? { ...f, logs: f.logs + (had ? -1 : 1) } : f)),
        },
      );
    }
    case "leave": {
      if (s.left[a.app]) return s;
      const name = WORLD[a.app].name;
      return write(
        s,
        `You left ${name}`,
        [
          {
            kind: "app",
            nsid: `${name} disconnected`,
            detail: "no group records changed",
            by: "you",
          },
        ],
        { left: { ...s.left, [a.app]: true } },
      );
    }
    case "return": {
      if (!s.left[a.app]) return s;
      const name = WORLD[a.app].name;
      return write(
        s,
        `Back in ${name}`,
        [
          {
            kind: "app",
            nsid: `${name} reconnected`,
            detail: `read ${memberTotal(s)} members from ${hostOf(s.hostId).domain}`,
            by: "you",
          },
        ],
        { left: { ...s.left, [a.app]: false } },
      );
    }
    case "move": {
      if (s.walled || s.move.phase !== "idle" || a.to === s.hostId) return s;
      const to = hostOf(a.to);
      return write(
        s,
        `Moving to ${to.name}`,
        [
          {
            kind: "migration",
            nsid: "com.atproto.repo.importRepo",
            detail: `at ${to.domain}  ${s.records.toLocaleString("en-US")} records`,
            by: "you",
          },
        ],
        {
          move: { phase: "moving", from: s.hostId, to: a.to },
        },
      );
    }
    case "moved": {
      if (s.move.phase !== "moving") return s;
      const to = hostOf(s.move.to);
      const seq = s.seq + 1;
      return write(
        s,
        `Moved to ${to.name} with every member and role`,
        [
          {
            kind: "migration",
            nsid: "com.atproto.identity.submitPlcOperation",
            detail: `${GROUP.shortDid}  service → ${to.domain}`,
            by: "you",
          },
        ],
        {
          hostId: to.id,
          moves: s.moves + 1,
          move: { ...s.move, phase: "done" },
          chat: [
            ...s.chat,
            {
              id: `c${seq}`,
              kind: "sys",
              by: "group",
              text: `moved to ${to.name}. Everyone's still here.`,
              time: chatTime(),
            },
          ],
        },
      );
    }
    case "settle":
      return s.move.phase === "done" ? { ...s, move: { ...s.move, phase: "idle" } } : s;
    default:
      return s;
  }
}

const Ctx = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null);

export function LiveProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);

  // A move takes a couple of seconds, then the group is settled at its new host.
  const { phase } = state.move;
  useEffect(() => {
    if (phase === "idle") return;
    const t = window.setTimeout(
      () => dispatch({ type: phase === "moving" ? "moved" : "settle" }),
      phase === "moving" ? 2400 : 4000,
    );
    return () => window.clearTimeout(t);
  }, [phase]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLive() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLive needs a LiveProvider");
  return v;
}

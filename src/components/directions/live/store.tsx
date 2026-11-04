"use client";

// One group, one state. Every tile on the page is a different app reading the
// same group, so they all read from this store. A change made in one app is
// written once, then every other app that shows it lights up.
// All data here is made up and lives in the browser.

import {
  createContext,
  type Dispatch,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";

export type AppId = "gather" | "natter" | "sundial" | "marginalia" | "shoebox" | "host";
export type Role = "admin" | "moderator" | "member";

// The apps that read the group. The host is where it lives, not an app.
export const APPS: AppId[] = ["gather", "natter", "sundial", "marginalia", "shoebox"];

export const APP: Record<AppId, { name: string; accent: string }> = {
  gather: { name: "Gather", accent: "#8a46c4" },
  natter: { name: "Natter", accent: "#3aa6f5" },
  sundial: { name: "Sundial", accent: "#f0612f" },
  marginalia: { name: "Marginalia", accent: "#23824c" },
  shoebox: { name: "Shoebox", accent: "#e3a100" },
  host: { name: "Home", accent: "#2f6fe0" },
};

export const NETWORK_ACCENT = "#2fb673";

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

export const GROUP = {
  name: "Riverside Book Club",
  did: "did:plc:rvbk7q2m4xz6tyl3hcw5np",
  shortDid: "did:plc:rvbk7q…5np",
};

export interface Person {
  id: string;
  name: string;
  color: string;
  role: Role;
  note: string;
  you?: boolean;
  fresh?: number;
}

export interface ChatLine {
  id: string;
  kind: "msg" | "sys";
  by?: string;
  text: string;
  time: string;
  photo?: number;
}

export interface Meeting {
  id: string;
  weekday: string;
  day: string;
  month: string;
  title: string;
  place: string;
  base: number;
  going: string[];
}

export interface Photo {
  id: string;
  seed: number;
  fresh?: boolean;
}

export interface Pick {
  id: string;
  title: string;
  author: string;
  votes: number;
}

export type Verb =
  | "create"
  | "update"
  | "delete"
  | "call"
  | "move"
  | "identity"
  | "leave"
  | "return";

export interface LogEntry {
  id: string;
  verb: Verb;
  nsid: string;
  detail: string;
  app: AppId | null;
  by: string;
  time: string;
}

export interface Sync {
  key: number;
  label: string;
  origin: boolean;
}

export interface Pulse {
  id: number;
  from: AppId | null;
  to: AppId[];
}

export interface State {
  seq: number;
  people: Person[];
  hidden: { total: number; admins: number; moderators: number };
  chat: ChatLine[];
  meetings: Meeting[];
  photos: Photo[];
  photoTotal: number;
  picks: Pick[];
  myVote: string | null;
  records: number;
  hostId: string;
  move: { phase: "idle" | "moving" | "done"; to: string; key: number };
  apps: Record<AppId, boolean>;
  missed: Record<AppId, number>;
  sync: Partial<Record<AppId, Sync>>;
  pulses: Pulse[];
  log: LogEntry[];
  notice: { key: number; text: string } | null;
  inviteOpen: boolean;
  walled: boolean;
  done: { invite: boolean; rsvp: boolean; move: boolean; leave: boolean };
  ambient: boolean;
}

const COLORS = ["#ff7a59", "#62c067", "#7aa8ff", "#ffc94a", "#c38bff", "#3ccf9a", "#ff8fb1"];

export const SUGGESTED = ["Rosa Diaz", "Theo Park", "Ines Moreau", "Kwame Mensah"];

const initial: State = {
  seq: 0,
  people: [
    { id: "mara", name: "Mara Ellison", color: "#ff7a59", role: "admin", note: "Started the club" },
    { id: "you", name: "You", color: "#1a1714", role: "admin", note: "Joined 2023", you: true },
    { id: "priya", name: "Priya Raman", color: "#7aa8ff", role: "moderator", note: "Joined 2021" },
    { id: "jonah", name: "Jonah Abebe", color: "#ffc94a", role: "moderator", note: "Joined 2022" },
    { id: "sam", name: "Sam Okafor", color: "#c38bff", role: "member", note: "Joined 2024" },
    { id: "ada", name: "Ada Lindqvist", color: "#3ccf9a", role: "member", note: "Joined 2025" },
  ],
  hidden: { total: 208, admins: 0, moderators: 1 },
  chat: [
    { id: "c1", kind: "sys", by: "jonah", text: "is now a moderator", time: "9:12" },
    {
      id: "c2",
      kind: "msg",
      by: "mara",
      text: "Chapter 9 tonight. Bring a tree fact.",
      time: "9:40",
    },
    { id: "c3", kind: "msg", by: "priya", text: "I'll bring the scones again.", time: "9:42" },
    { id: "c4", kind: "msg", by: "sam", text: "Save me a seat by the window?", time: "9:51" },
  ],
  meetings: [
    {
      id: "m1",
      weekday: "Thu",
      day: "14",
      month: "Nov",
      title: "The Overstory, part two",
      place: "Riverside Library, room 2 · 7 pm",
      base: 19,
      going: ["mara", "priya", "jonah", "ada"],
    },
    {
      id: "m2",
      weekday: "Thu",
      day: "12",
      month: "Dec",
      title: "December pick",
      place: "Riverside Library · 7 pm",
      base: 6,
      going: [],
    },
    {
      id: "m3",
      weekday: "Sat",
      day: "11",
      month: "Jan",
      title: "Winter book swap",
      place: "Mara's place · 2 pm",
      base: 11,
      going: [],
    },
  ],
  photos: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: `ph${n}`, seed: n })),
  photoTotal: 38,
  picks: [
    { id: "piranesi", title: "Piranesi", author: "Susanna Clarke", votes: 41 },
    { id: "sweetgrass", title: "Braiding Sweetgrass", author: "Robin Wall Kimmerer", votes: 37 },
    { id: "lefthand", title: "The Left Hand of Darkness", author: "Ursula K. Le Guin", votes: 29 },
  ],
  myVote: null,
  records: 1284,
  hostId: "meadow",
  move: { phase: "idle", to: "meadow", key: 0 },
  apps: { gather: true, natter: true, sundial: true, marginalia: true, shoebox: true, host: true },
  missed: { gather: 0, natter: 0, sundial: 0, marginalia: 0, shoebox: 0, host: 0 },
  sync: {},
  pulses: [],
  log: [],
  notice: null,
  inviteOpen: false,
  walled: false,
  done: { invite: false, rsvp: false, move: false, leave: false },
  ambient: false,
};

export type Action =
  | { type: "invite"; name: string }
  | { type: "ambient" }
  | { type: "role"; id: string; role: Role }
  | { type: "say"; text: string }
  | { type: "rsvp" }
  | { type: "photo" }
  | { type: "vote"; id: string }
  | { type: "leave"; app: AppId }
  | { type: "return"; app: AppId }
  | { type: "move"; to: string }
  | { type: "moved" }
  | { type: "settle" }
  | { type: "expire"; upto: number }
  | { type: "inviteOpen"; open: boolean }
  | { type: "walled"; on: boolean };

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
  for (let i = 0; i < 6; i++) {
    out += abc[(h >>> (i * 5)) & 31];
  }
  return `did:plc:${out}…`;
}

export function firstName(p: Person) {
  return p.you ? "You" : p.name.split(" ")[0];
}

export function memberTotal(s: State) {
  return s.people.length + s.hidden.total;
}

export function roleCounts(s: State) {
  const admins = s.people.filter((p) => p.role === "admin").length + s.hidden.admins;
  const moderators = s.people.filter((p) => p.role === "moderator").length + s.hidden.moderators;
  return { admins, moderators };
}

export function readingApps(s: State) {
  return APPS.filter((a) => s.apps[a]).length;
}

export function hostOf(id: string) {
  return HOSTS.find((h) => h.id === id) ?? HOSTS[0];
}

type Entry = Omit<LogEntry, "id" | "time">;

// Write the change once, then tell every app that shows it. Apps that are
// switched off miss the moment but catch up from the network when they come back.
function ripple(
  s: State,
  origin: AppId | null,
  labels: Partial<Record<AppId, string>>,
  entries: Entry[],
  originLabel = "Saved",
): State {
  const seq = s.seq + 1;
  const sync = { ...s.sync };
  const missed = { ...s.missed };
  const to: AppId[] = [];
  for (const [app, label] of Object.entries(labels) as [AppId, string][]) {
    if (app === origin) continue;
    if (s.apps[app]) {
      sync[app] = { key: seq, label, origin: false };
      to.push(app);
    } else {
      missed[app] += 1;
    }
  }
  if (origin && s.apps[origin]) sync[origin] = { key: seq, label: originLabel, origin: true };
  const time = clock();
  const log = [
    ...entries.map((e, i) => ({ ...e, id: `${seq}-${i}`, time })).reverse(),
    ...s.log,
  ].slice(0, 30);
  return { ...s, seq, sync, missed, log, pulses: [...s.pulses, { id: seq, from: origin, to }] };
}

function join(s: State, name: string, by: "you" | "ambient"): State {
  const seq = s.seq + 1;
  const person: Person = {
    id: `p${seq}`,
    name,
    color: COLORS[(s.people.length + seq) % COLORS.length],
    role: "member",
    note: by === "you" ? "Joined just now" : "Joined by invite link",
    fresh: seq,
  };
  const first = name.split(" ")[0];
  const did = fakeDid(name);
  const [m1, ...rest] = s.meetings;
  const next: State = {
    ...s,
    people: [s.people[0], s.people[1], person, ...s.people.slice(2)],
    chat: [
      ...s.chat,
      { id: `c${seq}`, kind: "sys", by: person.id, text: "joined the group", time: chatTime() },
    ],
    meetings: [{ ...m1, going: [...m1.going, person.id] }, ...rest],
    records: s.records + 1,
    inviteOpen: false,
    done: by === "you" ? { ...s.done, invite: true } : s.done,
    ambient: true,
  };
  const entries: Entry[] =
    by === "you"
      ? [
          {
            verb: "call",
            nsid: "group.opensocial.createInvite",
            detail: `invitee ${did}`,
            app: "gather",
            by: "you",
          },
          {
            verb: "create",
            nsid: "group.opensocial.membership",
            detail: `rkey ${did}  roles [member]`,
            app: "gather",
            by: "you",
          },
        ]
      : [
          {
            verb: "create",
            nsid: "group.opensocial.membership",
            detail: `rkey ${did}  roles [member]`,
            app: null,
            by: first.toLowerCase(),
          },
        ];
  return ripple(
    next,
    by === "you" ? "gather" : null,
    {
      gather: `${first} joined`,
      natter: `${first} joined`,
      sundial: `${first} is going`,
      marginalia: "+1 reader",
      shoebox: `Shared with ${first}`,
      host: "+1 member",
    },
    entries,
    "Invite sent",
  );
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "invite": {
      const name = a.name.trim().replace(/\s+/g, " ").slice(0, 40);
      if (!name) return s;
      return join(s, name, "you");
    }
    case "ambient": {
      if (s.ambient) return s;
      return join(s, "Lena Ortiz", "ambient");
    }
    case "role": {
      const p = s.people.find((x) => x.id === a.id);
      if (!p || p.you || p.role === a.role) return s;
      const people = s.people.map((x) => (x.id === a.id ? { ...x, role: a.role } : x));
      const first = firstName(p);
      const text =
        a.role === "member" ? "is a member again" : `is now ${article(a.role)} ${a.role}`;
      const next: State = {
        ...s,
        people,
        chat: [...s.chat, { id: `c${s.seq + 1}`, kind: "sys", by: p.id, text, time: chatTime() }],
      };
      return ripple(
        next,
        "gather",
        { natter: `${first}: ${a.role}`, host: "Roles updated" },
        [
          {
            verb: "update",
            nsid: "group.opensocial.membership",
            detail: `rkey ${fakeDid(p.name)}  roles [${a.role}]`,
            app: "gather",
            by: "you",
          },
        ],
        "Role saved",
      );
    }
    case "say": {
      const text = a.text.trim().slice(0, 140);
      if (!text) return s;
      const next: State = {
        ...s,
        chat: [...s.chat, { id: `c${s.seq + 1}`, kind: "msg", by: "you", text, time: chatTime() }],
      };
      return ripple(
        next,
        "natter",
        {},
        [
          {
            verb: "create",
            nsid: "example.natter.message",
            detail: `text "${text.length > 26 ? `${text.slice(0, 26)}…` : text}"`,
            app: "natter",
            by: "you",
          },
        ],
        "Sent",
      );
    }
    case "rsvp": {
      const [m1, ...rest] = s.meetings;
      const going = m1.going.includes("you");
      const next: State = {
        ...s,
        meetings: [
          { ...m1, going: going ? m1.going.filter((x) => x !== "you") : [...m1.going, "you"] },
          ...rest,
        ],
        done: { ...s.done, rsvp: true },
      };
      const count = m1.base + m1.going.length + (going ? -1 : 1);
      return ripple(
        next,
        "sundial",
        { natter: `${count} going` },
        [
          {
            verb: going ? "delete" : "create",
            nsid: "community.lexicon.calendar.rsvp",
            detail: going ? "event 14 Nov" : "event 14 Nov  status going",
            app: "sundial",
            by: "you",
          },
        ],
        going ? "Removed" : "You're going",
      );
    }
    case "photo": {
      const seq = s.seq + 1;
      const next: State = {
        ...s,
        photos: [{ id: `ph${seq + 100}`, seed: seq + 7, fresh: true }, ...s.photos].slice(0, 12),
        photoTotal: s.photoTotal + 1,
        chat: [
          ...s.chat,
          {
            id: `c${seq}`,
            kind: "sys",
            by: "you",
            text: "added a photo",
            time: chatTime(),
            photo: seq + 7,
          },
        ],
        records: s.records + 1,
      };
      return ripple(
        next,
        "shoebox",
        { natter: "New photo" },
        [
          {
            verb: "create",
            nsid: "example.shoebox.photo",
            detail: "album summer-picnic  blob 1.2 MB",
            app: "shoebox",
            by: "you",
          },
        ],
        "Added",
      );
    }
    case "vote": {
      if (s.myVote === a.id) return s;
      const picks = s.picks.map((p) => ({
        ...p,
        votes: p.votes + (p.id === a.id ? 1 : 0) - (p.id === s.myVote ? 1 : 0),
      }));
      const [lead, next] = [...picks].sort((x, y) => y.votes - x.votes);
      return ripple(
        { ...s, picks, myVote: a.id },
        "marginalia",
        { sundial: `Dec: ${lead.votes} to ${next.votes}` },
        [
          {
            verb: s.myVote ? "update" : "create",
            nsid: "example.marginalia.vote",
            detail: `pick "${picks.find((p) => p.id === a.id)?.title ?? ""}"`,
            app: "marginalia",
            by: "you",
          },
        ],
        "Voted",
      );
    }
    case "leave": {
      if (!s.apps[a.app] || a.app === "host") return s;
      const seq = s.seq + 1;
      const name = APP[a.app].name;
      const left = readingApps(s) - 1;
      return {
        ...s,
        seq,
        apps: { ...s.apps, [a.app]: false },
        missed: { ...s.missed, [a.app]: 0 },
        sync: { ...s.sync, [a.app]: undefined },
        notice: {
          key: seq,
          text:
            left > 0
              ? `You left ${name}. Nothing in the group changed.`
              : "You left every app. The group is still at its home.",
        },
        done: { ...s.done, leave: true },
        log: [
          {
            id: `${seq}-0`,
            verb: "leave" as const,
            nsid: `${name} signed out`,
            detail: "0 group records deleted",
            app: a.app,
            by: "you",
            time: clock(),
          },
          ...s.log,
        ].slice(0, 30),
      };
    }
    case "return": {
      if (s.apps[a.app]) return s;
      const n = s.missed[a.app];
      const back: State = { ...s, apps: { ...s.apps, [a.app]: true }, notice: null };
      const out = ripple(
        back,
        null,
        { [a.app]: n ? `Caught up on ${n} change${n === 1 ? "" : "s"}` : "All here" },
        [
          {
            verb: "return",
            nsid: `${APP[a.app].name} signed in`,
            detail: `read ${memberTotal(s)} members from the network`,
            app: a.app,
            by: "you",
          },
        ],
      );
      return { ...out, missed: { ...out.missed, [a.app]: 0 } };
    }
    case "move": {
      if (s.move.phase !== "idle" || a.to === s.hostId) return s;
      const to = hostOf(a.to);
      const labels: Partial<Record<AppId, string>> = {};
      for (const app of APPS) labels[app] = "Following the move";
      const out = ripple(
        s,
        "host",
        labels,
        [
          {
            verb: "move",
            nsid: "com.atproto.repo.importRepo",
            detail: `${s.records.toLocaleString("en-US")} records → ${to.domain}`,
            app: "host",
            by: "you",
          },
        ],
        `Moving to ${to.name}`,
      );
      return { ...out, move: { phase: "moving", to: a.to, key: out.seq } };
    }
    case "moved": {
      if (s.move.phase !== "moving") return s;
      const to = hostOf(s.move.to);
      const labels: Partial<Record<AppId, string>> = {};
      for (const app of APPS) labels[app] = "Nothing lost";
      const out = ripple(
        { ...s, hostId: to.id, done: { ...s.done, move: true } },
        "host",
        labels,
        [
          {
            verb: "identity",
            nsid: GROUP.shortDid,
            detail: `service → https://${to.domain}`,
            app: "host",
            by: "you",
          },
        ],
        `Home is ${to.name}`,
      );
      return { ...out, move: { ...s.move, phase: "done" } };
    }
    case "settle":
      return s.move.phase === "done" ? { ...s, move: { ...s.move, phase: "idle" } } : s;
    case "expire":
      return { ...s, pulses: s.pulses.filter((p) => p.id > a.upto) };
    case "inviteOpen":
      return { ...s, inviteOpen: a.open };
    case "walled": {
      if (a.on === s.walled) return s;
      if (a.on) return { ...s, walled: true, inviteOpen: false, notice: null };
      // Out in the open again: every app that's still connected finds the group.
      const labels: Partial<Record<AppId, string>> = { host: "Group is public" };
      for (const app of APPS) labels[app] = "Found the group";
      const out = ripple({ ...s, walled: false }, null, labels, [
        {
          verb: "create",
          nsid: "group.opensocial.declaration",
          detail: `${GROUP.shortDid} is a group`,
          app: null,
          by: "you",
        },
      ]);
      return out;
    }
    default:
      return s;
  }
}

function article(role: Role) {
  return role === "admin" ? "an" : "a";
}

const Ctx = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null);

export function LiveProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);

  // Someone else joins a moment after the page opens, so the first thing a
  // visitor sees is one change showing up everywhere at once.
  useEffect(() => {
    const t = window.setTimeout(() => dispatch({ type: "ambient" }), 2600);
    return () => window.clearTimeout(t);
  }, []);

  // The move takes a couple of seconds, then each app confirms.
  const { phase } = state.move;
  useEffect(() => {
    if (phase === "idle") return;
    const t = window.setTimeout(
      () => dispatch({ type: phase === "moving" ? "moved" : "settle" }),
      phase === "moving" ? 2200 : 3800,
    );
    return () => window.clearTimeout(t);
  }, [phase]);

  const lastPulse = state.pulses.at(-1)?.id ?? 0;
  useEffect(() => {
    if (!lastPulse) return;
    const t = window.setTimeout(() => dispatch({ type: "expire", upto: lastPulse }), 1800);
    return () => window.clearTimeout(t);
  }, [lastPulse]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLive() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLive needs a LiveProvider");
  return v;
}

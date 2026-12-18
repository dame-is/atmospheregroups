// What each of the story's scenes draws. A scene builds its marks once and then sets them for
// any moment t seconds in, so it can pause, go back or show its last frame. Positions are in a
// 360 wide frame (player.ts fits it to the screen), and the captions' timings are in
// src/content/story.ts.

import { STORY_LOOKS, STORY_SCENES, STORY_WALLED } from "@/content/story";
import {
  arc,
  at,
  avatar,
  check,
  clamp,
  doc,
  E,
  ease,
  el,
  fl,
  key,
  lerp,
  lin,
  lock,
  P,
  PEOPLE,
  type Pt,
  type Rect,
  type Row,
  row,
  sa,
  server,
  show,
  st,
  tag,
  txt,
  type Who,
  type Win,
  win,
} from "./marks";

/** Where the club's cloud is and how it looks. Sheets: back, middle and front, then the dot. */
export interface CloudPose {
  x: number;
  y: number;
  w: number;
  o?: number;
  rise?: readonly number[];
  hi?: readonly number[];
  rules?: number;
}

/** What a scene asks of the marks every scene shares. */
export interface Frame {
  /** The words sit on the open sky, so they turn to paper. */
  onSky?: boolean;
  /** Where the sky shows through. */
  clips: (Rect | null)[];
  /** The horizon, where the field starts. */
  hz?: number;
  cloud?: CloudPose | null;
  name?: { x: number; y: number; o: number };
  host?: { x: number; y: number; o: number; s?: number; label?: boolean };
  thread?: { p: number; to: Pt };
}

export interface Live {
  draw(t: number): Frame;
  tap?(k: string): void;
  /** The caption to show instead of the timed one, after a tap. */
  sub?(): string | null;
}

export interface Kit {
  /** Where the club's account dot is, for the cloud drawn at a pose. */
  acct(cl: Pick<CloudPose, "x" | "y" | "w">): Pt;
  /** The cloud's point, at a pose, from its own units (about 2.24 wide, centered). */
  onCloud(cl: Pick<CloudPose, "x" | "y" | "w">, u: Pt): Pt;
}

type Make = (w: SVGGElement, o: SVGGElement, k: Kit) => Live;

const MEMBERS: Who[] = ["nia", "rosa", "sam"];
const PDS_FILES: Record<Who, string[]> = {
  nia: ["Hello, all", "December pick"],
  rosa: ["Snacks list", "Chapter 12"],
  sam: ["Can't wait"],
};
const CLUB = "Overdue Book Club";

/** Nia's PDS as a file browser, as big as a window across the scene. */
function bigPDS(w: SVGGElement, y: number) {
  const W = win(w, {
    x: 16,
    y,
    w: 328,
    h: 262,
    title: "Nia's PDS",
    who: "nia",
    right: "nia.example",
  });
  const rows = [
    row(W.c, 16, 26, 296, "fold", "Profile", "1 record"),
    row(W.c, 16, 56, 296, "fold", "Posts", "48 records"),
    row(W.c, 16, 86, 296, "fold", "Likes", "310 records"),
    row(W.c, 16, 116, 296, "fold", CLUB, "", "fold"),
    row(W.c, 40, 146, 272, "doc", "Hello, everyone", "Oct 2"),
    row(W.c, 40, 176, 272, "doc", "December pick", "Just now", "doc doc-on"),
  ];
  for (const r of rows.slice(0, 4))
    el("line", { x1: -6, x2: 302, y1: 13, y2: 13, class: "rule" }, r.g);
  const space = tag(rows[3].g, 160, -4, 40, 16, "space", "sig", 9.5);
  space.t.classList.add("t-k");
  const lk = lock(rows[3].g, 186, -11);
  const only = tag(rows[3].g, 246, -4, 92, 16, "Members only", "ink", 9.5);
  only.t.classList.add("t-on-ink");
  return { W, rows, space: space.g, lk, only: only.g };
}

/** A small PDS window with the club's folder open. */
function miniPDS(w: SVGGElement, x: number, y: number, who: Who, wide = 104) {
  const W = win(w, {
    x,
    y,
    w: wide,
    h: 120,
    bar: 22,
    title: `${PEOPLE[who].name}'s PDS`,
    who,
    small: true,
  });
  const f = row(W.c, 10, 20, wide - 20, "fold", "Book club", "", "fold", 10);
  const lk = lock(f.g, wide - 30, -11);
  const files = PDS_FILES[who].map((n, i) =>
    row(W.c, 14, 42 + i * 20, wide - 24, "doc", n, "", "", 9),
  );
  return { W, f, lk, files, x, y, wide };
}
type Mini = ReturnType<typeof miniPDS>;

const ROWH = 38;
const FEED: { who: Who; text: string; from: number }[] = [
  { who: "nia", text: "December pick: the lighthouse one", from: 1 },
  { who: "rosa", text: "Snacks list for Thursday", from: 0 },
  { who: "sam", text: "Can't wait!", from: 0 },
  { who: "rosa", text: "Chapter 12, no spoilers", from: 1 },
];

// A file in flight, growing a little at the middle of its arc.
function fly(n: SVGGElement, from: Pt, to: Pt, lift: number, q: number, grow = 0.5) {
  const [x, y] = arc(from, to, lift, ease(q));
  at(n, x - 5, y - 6, 1 + Math.sin(q * Math.PI) * grow);
  show(n, q > 0 && q < 1 ? 1 : 0);
}

const flash = (t: number, a: number, hold: number) =>
  fl(E(t, a, 0.2) * (1 - E(t, a + hold, 0.8)) * 0.9);

const FULL: Rect = { x: -2000, y: -3000, w: 4400, h: 6000 };
const durOf = (id: string) => [...STORY_SCENES, STORY_WALLED].find((s) => s.id === id)?.dur ?? 0;
const mixRect = (a: Rect, b: Rect, u: number): Rect => ({
  x: lerp(a.x, b.x, u),
  y: lerp(a.y, b.y, u),
  w: lerp(a.w, b.w, u),
  h: lerp(a.h, b.h, u),
});

// The scene before, held at its last frame under this one, so a scene can open where the last
// one stopped and fade what it doesn't keep.
function before(make: Make, w: SVGGElement, o: SVGGElement, k: Kit, id: string) {
  const gw = el("g", {}, w);
  const go = el("g", {}, o);
  const F = make(gw, go, k).draw(durOf(id));
  return {
    F,
    fade(u: number) {
      show(gw, 1 - u);
      show(go, 1 - u);
    },
  };
}

// ---------------------------------------------------------------- the scenes

// Nia on her own first, so the group's scenes can say "just like Nia".
const you: Make = (_w, o) => {
  const face = avatar(o, 0, 0, 30, "nia");
  const nm = el("g", {}, o);
  txt(nm, 0, 0, "Nia", "t-p t-b", "middle", 13);
  txt(nm, 0, 15, "@nia.example", "t-ps", "middle");
  const thr = el("path", { class: "thread" }, o);
  const pds = server(o, "Nia's PDS", "t-p");
  const keeps = ["Posts", "Likes", "Follows"].map((k, i) =>
    tag(o, 110 + i * 70, 566, 60, 22, k, "paper part", 10.5),
  );
  return {
    draw(t) {
      at(face, 180, lerp(316, 300, E(t, 0.2, 0.9)), Math.max(0.01, P(t, 0.2, 0.9)));
      show(face, E(t, 0.2, 0.3));
      at(nm, 180, lerp(358, 350, E(t, 1.2, 0.6)));
      show(nm, E(t, 1.2, 0.6));
      at(pds.g, 180, lerp(560, 512, P(t, 3.4, 0.8)));
      show(pds.g, E(t, 3.4, 0.3));
      const th = E(t, 4.1, 0.9);
      sa(thr, "d", `M180 376L180 ${fl(lerp(376, 470, th))}`);
      show(thr, th > 0.01 ? 1 : 0);
      keeps.forEach((k, i) => {
        show(k.g, P(t, 5.4 + i * 0.3, 0.5));
      });
      return {
        onSky: true,
        clips: [{ x: -2000, y: -3000, w: 4400, h: 6000 }],
        hz: 470,
        cloud: null,
      };
    },
  };
};

const everywhere: Make = (w, o, k) => {
  const prev = before(you, w, o, k, "you");
  const APPS = [
    { title: "Dogear", tone: undefined },
    { title: "Natter", tone: "teal" as const },
    { title: "Showbill", tone: "sig" as const },
  ];
  const apps = APPS.map((a, i) => {
    const x = 16 + i * 112;
    const A = win(w, {
      x,
      y: 196,
      w: 104,
      h: 150,
      bar: 22,
      title: a.title,
      small: true,
      tone: a.tone,
    });
    const sign = el("g", {}, A.c);
    txt(sign, 10, 16, "Signed in as", "t-s", undefined, 8.5);
    avatar(sign, 18, 33, 8, "nia");
    txt(sign, 30, 36, "@nia.example", "t-b", undefined, 8.5);
    el("line", { x1: 8, x2: 96, y1: 52, y2: 52, class: "rule" }, sign);
    return { A, sign, own: el("g", {}, A.c), mid: x + 52 };
  });
  // What Nia does in each app: a book she's on, a message, a meetup she's going to.
  const [dog, nat, bill] = apps;
  el(
    "rect",
    { x: 10, y: 64, width: 13, height: 19, class: "sig", style: "stroke:#121211" },
    dog.own,
  );
  txt(dog.own, 28, 72, "Reading", "t-s", undefined, 8.5);
  txt(dog.own, 28, 83, "The Lighthouse", "t-b", undefined, 8);
  el("rect", { x: 10, y: 64, width: 84, height: 20, rx: 10, class: "chip" }, nat.own);
  txt(nat.own, 20, 77.5, "Hi, all", undefined, undefined, 9.5);
  el("rect", { x: 10, y: 62, width: 30, height: 34, class: "ink" }, bill.own);
  txt(bill.own, 25, 75, "Thu", "t-on-ink", "middle", 8.5);
  txt(bill.own, 25, 88, "7 PM", "t-on-ink t-b", "middle", 9);
  txt(bill.own, 48, 76, "Meetup", "t-b", undefined, 9.5);
  txt(bill.own, 48, 88, "Going", "t-s", undefined, 8.5);

  // Nia herself, signing in to each app in turn.
  const goes = apps.map(() => avatar(o, 0, 0, 30, "nia"));
  const oldH = server(o, "Nia's PDS", "t-p");
  const newH = server(o, "Her new host", "t-p");
  const beams = apps.map(() => el("path", { class: "beam beam-ink" }, o));
  const toks = apps.map(() => doc(o, 0, 0, "doc doc-on"));
  const pack = el("g", {}, o);
  for (const i of [0, 1, 2]) doc(pack, i * 4, -i * 3, "doc doc-on");
  const BOTTOM = 346;
  const TOP_H = 470;
  return {
    draw(t) {
      prev.fade(E(t, 0.2, 0.7));
      apps.forEach((a, i) => {
        a.A.set(E(t, 0.3 + i * 0.15, 0.6));
        // Out of the open sky and into the window's "Signed in as" line.
        const q = E(t, 0.3 + i * 0.8, 0.8);
        at(goes[i], lerp(180, a.mid - 34, q), lerp(300, 251, q), lerp(1, 8 / 30, q));
        show(goes[i], t < 1.1 + i * 0.8 ? 1 : 0);
        show(a.sign, E(t, 1.05 + i * 0.8, 0.3));
        show(a.own, E(t, 5.0 + i * 0.4, 0.4));
      });
      // Her PDS stays where the last scene left it, joined to every app; then it moves and the
      // apps join the new host.
      const xOld = lerp(180, 90, E(t, 8.4, 0.8));
      at(oldH.g, xOld, 512);
      show(oldH.g, 1 - E(t, 9.8, 0.6));
      at(newH.g, 270, lerp(552, 512, P(t, 8.6, 0.8)));
      show(newH.g, E(t, 8.6, 0.3));
      const moved = t >= 9.9;
      beams.forEach((bm, i) => {
        const a = apps[i];
        const b = moved
          ? E(t, 10.1 + i * 0.15, 0.6)
          : E(t, 4.4 + i * 0.15, 0.6) * (1 - E(t, 8.3, 0.4));
        const sx = moved ? 270 : xOld;
        sa(bm, "d", `M${fl(sx)} ${TOP_H}L${fl(lerp(sx, a.mid, b))} ${fl(lerp(TOP_H, BOTTOM, b))}`);
        show(bm, b > 0.01 ? 1 : 0);
      });
      // What she does is saved to her PDS.
      toks.forEach((tok, i) => {
        fly(tok, [apps[i].mid, BOTTOM - 4], [180, TOP_H + 4], 6, lin(t, 5.2 + i * 0.4, 0.9));
      });
      const q = lin(t, 9.0, 1.1);
      const [px, py] = arc([90, 462], [270, 462], 30, ease(q));
      at(pack, px - 8, py - 8, 1 + Math.sin(q * Math.PI) * 0.4);
      show(pack, q > 0 && q < 1 ? 1 : 0);
      return { onSky: true, clips: [FULL], hz: 470, cloud: null };
    },
  };
};

const account: Make = (w, o, k) => {
  const prev = before(everywhere, w, o, k, "everywhere");
  return {
    draw: (t) => {
      prev.fade(E(t, 0, 0.6));
      return {
        onSky: true,
        clips: [FULL],
        hz: 470,
        cloud: { x: 180, y: 318, w: 210, rise: [P(t, 0.5, 1), P(t, 0.68, 1), P(t, 0.86, 1)] },
        name: { x: 180, y: lerp(214, 222, E(t, 1.5, 0.6)), o: E(t, 1.5, 0.6) },
        host: { x: 180, y: lerp(560, 512, P(t, 3.3, 0.8)), o: E(t, 3.3, 0.3), label: true },
        thread: { p: E(t, 4.1, 0.9), to: [180, 470] },
      };
    },
  };
};

const files: Make = (w) => {
  const c = bigPDS(w, 354);
  return {
    draw(t) {
      const u = E(t, 0, 0.9);
      c.W.set(E(t, 0.6, 0.7), 40);
      c.rows.forEach((r, i) => {
        const o =
          i < 3
            ? E(t, 1.3 + i * 0.3, 0.4)
            : i === 3
              ? E(t, 4.4, 0.4)
              : i === 4
                ? E(t, 5.1, 0.4)
                : 0;
        show(r.g, o);
      });
      sa(c.rows[3].hi, "opacity", fl(E(t, 4.4, 0.3) * (1 - E(t, 6.6, 1.2)) * 0.9));
      show(c.space, P(t, 4.8, 0.5));
      show(c.lk.g, E(t, 4.8, 0.3));
      show(c.only, 0);
      return {
        onSky: t < 0.35,
        clips: [
          {
            x: lerp(-200, 16, u),
            y: lerp(-400, 190, u),
            w: lerp(760, 328, u),
            h: lerp(1400, 152, u),
          },
        ],
        hz: lerp(470, 330, u),
        cloud: { x: 180, y: lerp(318, 262, u), w: lerp(210, 120, u) },
        name: { x: 180, y: 222, o: 1 - E(t, 0, 0.4) },
        host: { x: 180, y: 512, o: 1 - E(t, 0, 0.4), label: true },
        thread: { p: 1 - E(t, 0, 0.4), to: [180, 470] },
      };
    },
  };
};

const post: Make = (w, o) => {
  const A = win(w, {
    x: 16,
    y: 190,
    w: 328,
    h: 156,
    title: "Dogear",
    who: "nia",
    right: "A book tracker",
    sky: 46,
  });
  el(
    "rect",
    { x: 12, y: 10, width: 304, height: 36, class: "win", style: "stroke-width:1.2" },
    A.c,
  );
  const words = txt(A.c, 22, 32, "", "", undefined, 12);
  const btn = el("g", { transform: "translate(268 64)" }, A.c);
  el(
    "rect",
    {
      x: -26,
      y: -11,
      width: 52,
      height: 22,
      class: "sig",
      style: "stroke:#121211;stroke-width:1.2",
    },
    btn,
  );
  txt(btn, 0, 4, "Post", "t-k t-b", "middle");
  const nm = txt(o, 86, 241, CLUB, "t-p t-b");
  const pds = bigPDS(w, 356);
  const tok = doc(o, 0, 0, "doc doc-on");
  const line = "December pick: the one with the lighthouse.";
  return {
    draw(t) {
      const u = E(t, 0, 0.8);
      A.set(E(t, 0.2, 0.6), -12);
      st(words, line.slice(0, Math.round(line.length * lin(t, 1.0, 1.4))));
      show(nm, E(t, 0.6, 0.4));
      sa(btn, "transform", `translate(268 64)${t > 2.6 && t < 2.9 ? " scale(.9)" : ""}`);
      pds.rows.forEach((r, i) => {
        show(r.g, i < 5 ? 1 : E(t, 4.2, 0.3));
      });
      sa(pds.rows[5].hi, "opacity", fl(E(t, 4.2, 0.2) * (1 - E(t, 5.6, 1)) * 0.9));
      show(pds.space, 1);
      show(pds.lk.g, 1 - E(t, 6.6, 0.2));
      show(pds.only, P(t, 6.6, 0.5));
      sa(pds.rows[3].hi, "opacity", fl(E(t, 6.6, 0.3) * 0.7));
      // The post, from the button down into the folder.
      fly(tok, [284, 322], [58, 356 + 24 + 176 - 10], 30, lin(t, 2.9, 1.3), 0.6);
      return {
        clips: [{ x: 16, y: lerp(190, 214, u), w: 328, h: lerp(152, 46, u) }],
        hz: 252,
        cloud: { x: lerp(180, 50, u), y: lerp(262, 238, u), w: lerp(120, 52, u) },
      };
    },
  };
};

const gather: Make = (w, o) => {
  const A = win(w, {
    x: 16,
    y: 190,
    w: 328,
    h: 236,
    title: "Dogear",
    who: "sam",
    right: "A book tracker",
    sky: 44,
  });
  const nm = txt(o, 86, 240, CLUB, "t-p t-b");
  const rows = FEED.map((f, i) => {
    const g = el(
      "g",
      { transform: `translate(0 ${8 + i * ROWH})`, class: "hot", "data-hot": `feed${i}` },
      A.c,
    );
    const hi = el(
      "rect",
      { x: 6, y: 0, width: 316, height: ROWH - 4, class: "row-hi", opacity: 0 },
      g,
    );
    avatar(g, 24, 17, 10, f.who);
    txt(g, 42, 14, PEOPLE[f.who].name, "t-b");
    txt(g, 42, 27, f.text, "t-s", undefined, 10);
    doc(g, 300, 9, "doc");
    return { g, hi };
  });
  const minis = MEMBERS.map((who, i) => miniPDS(w, 16 + i * 112, 454, who));
  const beam = el("path", { class: "beam" }, o);
  const pass = key(o);
  const keys = minis.map(() => key(o));
  const toks = FEED.map(() => doc(o, 0, 0, "doc doc-on"));
  const link = el("path", { class: "beam beam-ink" }, o);
  let pick = -1;
  const src = (i: number): Mini => minis[MEMBERS.indexOf(FEED[i].who)];
  const H: Pt = [318, 252];
  return {
    draw(t) {
      A.set(E(t, 0, 0.6));
      show(nm, E(t, 0.3, 0.4));
      minis.forEach((m, i) => {
        m.W.set(E(t, 0.3 + i * 0.12, 0.6), 30);
      });
      // Ask the host, then get the pass.
      const b = E(t, 1.0, 0.8) * (1 - E(t, 3.2, 0.4));
      sa(beam, "d", `M180 300L${fl(lerp(180, H[0], b))} ${fl(lerp(300, H[1] - 20, b))}`);
      show(beam, b > 0.01 ? 1 : 0);
      const kp = lin(t, 2.2, 0.9);
      const [kx, ky] = arc([H[0], H[1] - 30], [262, 236], 14, ease(kp));
      at(pass, kx - 9, ky - 4, kp >= 1 ? 0.8 : 1);
      show(pass, kp > 0 ? 1 : 0);
      // The pass, on to each member's PDS.
      keys.forEach((k, i) => {
        const m = minis[i];
        const q = lin(t, 3.9 + i * 0.18, 0.8);
        const [x, y] = arc([262, 240], [m.x + m.wide - 36, m.y + 50], 20, ease(q));
        at(k, x - 9, y - 4, 0.8);
        show(k, q > 0 && q < 1 ? 1 : 0);
        const open = E(t, 4.7 + i * 0.18, 0.3);
        sa(m.lk.shackle, "transform", `translate(${fl(open * 3.4)} ${fl(-open * 1.2)})`);
      });
      // Each file, up into the feed.
      toks.forEach((tok, i) => {
        const m = src(i);
        const r = m.files[FEED[i].from];
        const q = lin(t, 5.4 + i * 0.6, 0.9);
        fly(
          tok,
          [m.x + 16, m.W.top + 42 + FEED[i].from * 20 - 6],
          [316, A.top + 8 + i * ROWH + 12],
          40,
          q,
        );
        show(rows[i].g, E(t, 5.4 + i * 0.6 + 0.85, 0.25));
        sa(r.hi, "opacity", fl(Math.sin(clamp(q) * Math.PI) * 0.8));
      });
      // A picked post shows where it lives.
      rows.forEach((r, i) => {
        sa(r.hi, "opacity", pick === i ? 0.9 : 0);
      });
      if (pick >= 0 && t > 8) {
        const m = src(pick);
        const from = FEED[pick].from;
        sa(m.files[from].hi, "opacity", 0.9);
        const sx = 321;
        const sy = A.top + 8 + pick * ROWH + 24;
        const ex = m.x + 22;
        const ey = m.W.top + 42 + from * 20 - 12;
        sa(link, "d", `M${sx} ${sy}C${sx} ${sy + 50} ${ex} ${ey - 60} ${ex} ${ey}`);
        show(link, 1);
      } else show(link, 0);
      return {
        clips: [A.clipNow],
        hz: 252,
        cloud: { x: 52, y: 236, w: 52 },
        host: {
          x: H[0],
          y: H[1],
          o: E(t, 0.4, 0.4),
          s: 0.55 * (1 + Math.sin(lin(t, 2.0, 0.4) * Math.PI) * 0.2),
        },
      };
    },
    tap(k) {
      pick = Number(k.replace("feed", ""));
    },
  };
};

const apps: Make = (w) => {
  // Each app draws the same group its own way; only the name, members and roles carry over.
  const shell = (x: number, y: number, title: string, tone?: "teal" | "sig") => {
    const A = win(w, { x, y, w: 160, h: 192, bar: 22, title, sky: 76, tone });
    return { A, ui: el("g", {}, A.c), own: el("g", {}, A.c) };
  };
  const faces = (p: Element, x: number, y: number, r: number) => {
    MEMBERS.forEach((who, i) => {
      avatar(p, x + i * (r * 2 - 2), y, r, who);
    });
  };

  // Dogear, a book tracker: the club as a card, and the book it's on.
  const dog = shell(16, 196, "Dogear");
  el(
    "rect",
    { x: 10, y: 10, width: 22, height: 22, class: "sig", style: "stroke:#121211;stroke-width:1" },
    dog.ui,
  );
  el(
    "path",
    { d: "M16 15h10v12h-10z M21 15v12", fill: "none", style: "stroke:#121211;stroke-width:1.3" },
    dog.ui,
  );
  txt(dog.ui, 40, 19, CLUB, "t-b", undefined, 10);
  txt(dog.ui, 40, 31, "214 members", "t-s");
  faces(dog.ui, 18, 48, 7);
  tag(dog.ui, 118, 48, 56, 16, "You: Admin", "chip", 9);
  el(
    "rect",
    { x: 10, y: 63, width: 13, height: 19, class: "sig", style: "stroke:#121211" },
    dog.own,
  );
  txt(dog.own, 30, 71, "Now reading", "t-s", undefined, 8.5);
  txt(dog.own, 30, 82, "The Lighthouse", "t-b", undefined, 9.5);

  // Natter, a chat app: the club as a channel, and a message in it.
  const nat = shell(184, 274, "Natter", "teal");
  txt(nat.ui, 10, 16, `# ${CLUB}`, "t-b", undefined, 9.5);
  faces(nat.ui, 15, 31, 5);
  txt(nat.ui, 40, 34, "214", "t-s", undefined, 8.5);
  tag(nat.ui, 128, 31, 44, 14, "Admin", "chip", 8.5);
  avatar(nat.own, 16, 62, 6.5, "rosa");
  el("rect", { x: 27, y: 52, width: 122, height: 20, rx: 10, class: "chip" }, nat.own);
  txt(nat.own, 36, 65.5, "Snacks are on me", undefined, undefined, 9.5);

  // Showbill, an events app: the club as a host, and its next meetup.
  const show_ = shell(16, 418, "Showbill", "sig");
  txt(show_.ui, 10, 16, CLUB, "t-b", undefined, 10);
  faces(show_.ui, 15, 31, 5);
  txt(show_.ui, 40, 34, "214 members", "t-s", undefined, 8.5);
  tag(show_.ui, 132, 31, 40, 14, "Admin", "chip", 8.5);
  el("rect", { x: 10, y: 46, width: 32, height: 38, class: "ink" }, show_.own);
  txt(show_.own, 26, 60, "Thu", "t-on-ink", "middle", 8.5);
  txt(show_.own, 26, 75, "7 PM", "t-on-ink t-b", "middle", 9.5);
  txt(show_.own, 50, 61, "Meetup", "t-b", undefined, 10);
  txt(show_.own, 50, 74, "3 going", "t-s", undefined, 8.5);

  const W = [dog, nat, show_];
  const arrive = [0.9, 4.5, 8.4];
  const P0: Pt = [96, 254];
  const P1: Pt = [264, 332];
  const P2: Pt = [96, 476];
  return {
    draw(t) {
      W.forEach((x, i) => {
        x.A.set(E(t, i * 0.15, 0.6), 14);
        show(x.ui, E(t, arrive[i], 0.5));
        show(x.own, E(t, Math.max(arrive[i] + 0.4, 7.6), 0.5));
      });
      const m1 = E(t, 2.9, 1.6);
      const m2 = E(t, 6.8, 1.6);
      const [a, b, u] = m2 > 0 ? [P1, P2, m2] : [P0, P1, m1];
      return {
        clips: W.map((x) => x.A.clipNow),
        hz: 520,
        cloud: { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), w: 78 },
      };
    },
  };
};

const move: Make = (w, o, k) => {
  const A = win(w, { x: 16, y: 190, w: 328, h: 262, bar: 0, sky: 262 });
  const hA = server(o, "Old host", "t-p");
  const hB = server(o, "New host", "t-p");
  const tA = el("path", { class: "thread" }, o);
  const tB = el("path", { class: "thread" }, o);
  const pack = el("g", {}, o);
  for (const i of [0, 1, 2]) doc(pack, i * 4, -i * 3, "doc");
  const minis = MEMBERS.map((who, i) => miniPDS(w, 16 + i * 112, 472, who));
  const ticks = minis.map((m) => {
    const c = check(o, m.x + m.wide - 12, m.y + 11);
    c.set(true);
    return c;
  });
  const cl = { x: 180, y: 290, w: 150 };
  const a = k.acct(cl);
  const toward = (pB: number, x: number) =>
    `M${fl(a[0])} ${fl(a[1])}L${fl(lerp(a[0], x, pB))} ${fl(lerp(a[1], 392, pB))}`;
  return {
    draw(t) {
      A.set(E(t, 0, 0.5), 0);
      minis.forEach((m, i) => {
        m.W.set(E(t, 0.2 + i * 0.1, 0.5), 24);
      });
      const xA = lerp(104, 50, E(t, 3.4, 1));
      at(hA.g, xA, 430);
      show(hA.g, E(t, 0.3, 0.4) * (1 - E(t, 4.0, 0.6)));
      at(hB.g, 256, lerp(480, 430, P(t, 2.6, 0.8)));
      show(hB.g, E(t, 2.6, 0.3));
      const pA = E(t, 0.6, 0.8) * (1 - E(t, 2.8, 0.5));
      sa(tA, "d", toward(pA, xA));
      show(tA, pA > 0.01 ? 1 : 0);
      const pB = E(t, 4.6, 0.8);
      sa(tB, "d", toward(pB, 256));
      show(tB, pB > 0.01 ? 1 : 0);
      const q = lin(t, 3.0, 1.2);
      const [x, y] = arc([104, 400], [256, 400], 34, ease(q));
      at(pack, x - 8, y - 8, 1 + Math.sin(q * Math.PI) * 0.4);
      show(pack, q > 0 && q < 1 ? 1 : 0);
      ticks.forEach((c, i) => {
        show(c.g, P(t, 6.2 + i * 0.15, 0.5));
      });
      return {
        clips: [A.clipNow],
        hz: 392,
        cloud: cl,
        name: { x: 180, y: 222, o: E(t, 0.3, 0.4) },
      };
    },
  };
};

const roles: Make = (w, o) => {
  const A = win(w, { x: 16, y: 190, w: 328, h: 270, title: `Roles in ${CLUB}` });
  avatar(A.c, 24, 22, 11, "nia");
  txt(A.c, 42, 26, "Nia", "t-b", undefined, 12);
  const NAMES = ["Member", "Moderator", "Admin"];
  const WIDE = [56, 70, 48];
  const LEFT = [96, 158, 234];
  const chips = NAMES.map((r, i) => {
    const c = tag(A.c, LEFT[i] + WIDE[i] / 2, 22, WIDE[i], 20, r, "chip", 9.5);
    sa(c.g, "class", "hot");
    sa(c.g, "data-hot", `role${i}`);
    return c;
  });
  const ACTS: [string, number][] = [
    ["Read and post", 0],
    ["See who's in", 0],
    ["Pin a post", 1],
    ["Label a post", 1],
    ["Remove a member", 1],
    ["Send invites", 2],
    ["Change roles", 2],
  ];
  const acts = ACTS.map(([s, r], i) => {
    const g = el("g", { transform: `translate(0 ${52 + i * 26})` }, A.c);
    el("line", { x1: 12, x2: 316, y1: -13, y2: -13, class: "rule" }, g);
    const c = check(g, 24, 0);
    const words = txt(g, 40, 4, s, "", undefined, 11);
    const how = txt(g, 314, 4, r ? "as the group" : "as you", "t-s", "end");
    return { c, words, how, r };
  });
  const nia = miniPDS(w, 16, 478, "nia", 156);
  show(nia.files[1].g, 0);
  const hostW = win(w, {
    x: 188,
    y: 478,
    w: 156,
    h: 120,
    bar: 22,
    title: "Group host",
    small: true,
  });
  row(hostW.c, 10, 20, 136, "fold", "Pins", "", "fold", 10);
  const pin = row(hostW.c, 20, 42, 126, "doc", "December pick", "", "doc doc-on", 9.5);
  const t1 = doc(o, 0, 0, "doc doc-on");
  const t2 = doc(o, 0, 0, "doc doc-on");
  let held = [false, false, false];
  let touched = false;
  const BEAT = [0.8, 2.6, 4.4];
  return {
    draw(t) {
      A.set(E(t, 0, 0.5));
      nia.W.set(E(t, 5.6, 0.5), 20);
      hostW.set(E(t, 5.8, 0.5), 20);
      if (!touched) held = BEAT.map((b) => t >= b);
      chips.forEach((ch, i) => {
        sa(ch.box, "class", held[i] ? "chip chip-on" : "chip");
        sa(ch.t, "class", held[i] ? "t-b t-on-ink" : "t-b");
        const x = LEFT[i] + WIDE[i] / 2;
        const bump = !touched && Math.abs(t - BEAT[i]) < 0.15;
        sa(ch.g, "transform", `translate(${x} 22)${bump ? " scale(1.08)" : ""}`);
      });
      const can = (r: number) =>
        r === 0 ? held.some(Boolean) : r === 1 ? held[1] || held[2] : held[2];
      for (const a of acts) {
        a.c.set(can(a.r));
        sa(a.words, "opacity", can(a.r) ? 1 : 0.45);
        sa(a.how, "opacity", can(a.r) ? 1 : 0.35);
      }
      // A post, as Nia, to Nia's PDS; a pin, as the group, to the host.
      fly(t1, [60, A.top + 52], [40, 478 + 22 + 42 + 20 - 6], 20, lin(t, 6.6, 1.1));
      show(nia.files[1].g, E(t, 7.6, 0.3));
      sa(nia.files[1].hi, "opacity", flash(t, 7.6, 1));
      const q2 = lin(t, 8.0, 1.1);
      fly(t2, [60, A.top + 104], [212, 478 + 22 + 42 - 6], 20, q2);
      if (!can(1)) show(t2, 0);
      show(pin.g, can(1) ? E(t, 9.0, 0.3) : 0);
      sa(pin.hi, "opacity", flash(t, 9.0, 1));
      return { clips: [], cloud: null };
    },
    tap(key) {
      const i = Number(key.replace("role", ""));
      touched = true;
      held[i] = !held[i];
    },
  };
};

// The homepage's before and after (landing/Itself.tsx), played once: six groups as the same card
// in FriendCorp's app, then a line sweeps across and each looks like itself on the open sky. The
// drawings follow landing/Looks.tsx with its fixed colors, so they read the same in both themes.
const INK = "#121211";
const LOOK = {
  paper: "#f1eee6",
  paperDeep: "#d5d0c2",
  gold: "#eeb111",
  goldDeep: "#c08a00",
  lilac: "#c9b8ff",
  lilacDeep: "#a48fe8",
  mint: "#93e6bb",
  pink: "#ffa3c9",
  pinkHot: "#ff6fae",
};
const fill = (c: string) => ({ style: `fill:${c}` });
const line_ = (c: string, w: number, more = "") => ({
  style: `fill:none;stroke:${c};stroke-width:${w}${more}`,
});
// Text with its own size and weight. The weight goes in font-variation-settings, which the
// scene's text rule sets; no width axis, so sizes stand in for the homepage's wide and narrow cuts.
function word(
  p: Element,
  x: number,
  y: number,
  s: string,
  size: number,
  color: string,
  wght = 700,
  anchor?: "middle",
  more = "",
) {
  const n = txt(p, x, y, s, "", anchor);
  sa(
    n,
    "style",
    `fill:${color};font-size:${size}px;font-weight:${wght};font-variation-settings:"wght" ${wght}${more}`,
  );
  return n;
}
const hole = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

function lattice(w: number, h: number, step: number) {
  const d: string[] = [];
  const reach = (w + h) / 2;
  for (let c = -reach + step / 2; c < reach; c += step) {
    const [a, b] = [fl(c - h / 2), fl(c + h / 2)];
    d.push(`M${a} ${-h / 2}L${b} ${h / 2}M${b} ${-h / 2}L${a} ${h / 2}`);
  }
  return d.join("");
}

// Each drawing in its own box, w by h, turned by `turn` degrees about its middle.
const DRAWN: Record<string, { w: number; h: number; turn: number; draw: (p: Element) => void }> = {
  book: {
    w: 75,
    h: 98,
    turn: -4,
    draw(p) {
      el("path", { d: "M66 1 73 6.5V90.5H9L2 85Z", ...fill(LOOK.goldDeep) }, p);
      el("path", { d: "M66 3.7 70.5 7.2V88.2H8L3.9 85H66Z", ...fill(LOOK.paper) }, p);
      el("path", { d: "M67.5 4.9V86.1H5.3M69 6V87.2H6.7", ...line_(LOOK.paperDeep, 0.7) }, p);
      el("path", { d: "M49 86.5h6V98l-3-3.2-3 3.2Z", ...fill(LOOK.pink) }, p);
      el("rect", { x: 2, y: 1, width: 64, height: 84, ...fill(LOOK.gold) }, p);
      el("rect", { x: 2, y: 1, width: 10, height: 84, ...fill(INK) }, p);
      word(p, 16, 24, "Over", 20, INK, 800);
      word(p, 16, 44, "due", 20, INK, 800);
      word(p, 16.6, 77.6, "Book Club", 8.4, INK, 640);
      const st_ = el("g", { transform: "rotate(12 51 60)" }, p);
      el("circle", { cx: 51, cy: 60, r: 10.5, ...fill(LOOK.paper) }, st_);
      word(st_, 51, 58.6, "Due", 5.8, INK, 760, "middle");
      word(st_, 51, 64.9, "Thu", 5.8, INK, 760, "middle");
    },
  },
  choir: {
    w: 80,
    h: 98,
    turn: 2,
    draw(p) {
      el("path", { d: "M0 0H80V87L69 98H0Z", ...fill(INK) }, p);
      el("path", { d: "M69 98V87H80Z", ...fill(LOOK.paper) }, p);
      el(
        "path",
        {
          d: "M0 18H80M0 25H80M0 32H80M0 39H80M0 46H80",
          ...line_(LOOK.lilac, 0.7, ";opacity:0.6"),
        },
        p,
      );
      const g = el("g", fill(LOOK.gold), p);
      for (const [x, y, top] of [
        [13, 42.5, 18.5],
        [28, 35.5, 14.5],
        [47, 32, 11.5],
        [62, 25, 7.5],
      ]) {
        el("ellipse", { cx: x, cy: y, rx: 4.5, ry: 3.2, transform: `rotate(-22 ${x} ${y})` }, g);
        el("rect", { x: fl(x + 3.05), y: top, width: 1.25, height: fl(y - top - 0.8) }, g);
      }
      el("path", { d: "M16.05 18.5 32.3 14.5v3.6L16.05 22.1Z" }, g);
      el("path", { d: "M50.05 11.5 66.3 7.5v3.6L50.05 15.1Z" }, g);
      word(p, 7, 68, "Tuesday night", 8.6, LOOK.lilac, 520);
      word(p, 6, 89.5, "Choir", 25, LOOK.lilac, 700);
    },
  },
  game: {
    w: 90,
    h: 100,
    turn: 0,
    draw(p) {
      const back = el("g", { transform: "translate(40 51.5) rotate(-11)" }, p);
      el("rect", { x: -31, y: -43.5, width: 62, height: 87, rx: 5, ...fill(LOOK.paper) }, back);
      el(
        "rect",
        { x: -27.8, y: -40.3, width: 55.6, height: 80.6, rx: 2.4, ...fill(LOOK.lilac) },
        back,
      );
      const cp = el("clipPath", { id: "story-look-back" }, back);
      el("rect", { x: -27.8, y: -40.3, width: 55.6, height: 80.6, rx: 2.4 }, cp);
      el(
        "path",
        { d: lattice(55.6, 80.6, 6.2), "clip-path": "url(#story-look-back)", ...line_(INK, 0.6) },
        back,
      );
      const front = el("g", { transform: "translate(54 50) rotate(6)" }, p);
      el("rect", { x: -31, y: -43.5, width: 62, height: 87, rx: 5, ...fill(LOOK.paper) }, front);
      el("path", { d: "M0 -34 25 0 0 34-25 0Z", ...fill(LOOK.pink) }, front);
      for (const turn of [0, 180]) {
        const ix = el("g", { transform: `rotate(${turn})` }, front);
        word(ix, -23.6, -28.6, "S", 10.5, INK, 800, "middle");
        el("path", { d: "M-23.6 -25.6l2.9 3.9-2.9 3.9-2.9-3.9Z", ...fill(LOOK.pinkHot) }, ix);
      }
      word(front, 0, -12.5, "Sam's", 8.4, INK, 620, "middle");
      word(front, 0, 3.6, "Game", 17, INK, 800, "middle");
      word(front, 0, 19, "Night", 17, INK, 800, "middle");
    },
  },
  run: {
    w: 106,
    h: 78,
    turn: -3,
    draw(p) {
      const holes = hole(7, 7, 2.1) + hole(99, 7, 2.1);
      const foot = hole(7, 71, 2.1) + hole(99, 71, 2.1);
      el(
        "path",
        {
          "fill-rule": "evenodd",
          d: `M2.5 0H103.5a2.5 2.5 0 0 1 2.5 2.5V75.5a2.5 2.5 0 0 1-2.5 2.5H2.5A2.5 2.5 0 0 1 0 75.5V2.5A2.5 2.5 0 0 1 2.5 0Z${holes}${foot}`,
          ...fill(LOOK.paper),
        },
        p,
      );
      el(
        "path",
        {
          "fill-rule": "evenodd",
          d: `M2.5 0H103.5a2.5 2.5 0 0 1 2.5 2.5V16H0V2.5A2.5 2.5 0 0 1 2.5 0Z${holes}`,
          ...fill(INK),
        },
        p,
      );
      word(p, 53, 11.2, "Austin Run Club", 8.6, LOOK.paper, 720, "middle");
      word(p, 53, 55, "38", 46, INK, 900, "middle", ";letter-spacing:-0.02em");
      el(
        "path",
        {
          "fill-rule": "evenodd",
          d: `M0 62.5H106V75.5a2.5 2.5 0 0 1-2.5 2.5H2.5A2.5 2.5 0 0 1 0 75.5Z${foot}`,
          ...fill(LOOK.pink),
        },
        p,
      );
      el("path", { d: "M0 62.5H106", ...line_(INK, 0.6, ";stroke-dasharray:1.6 2") }, p);
      word(p, 53, 72.6, "Saturdays, 7 am", 6.6, INK, 560, "middle");
    },
  },
  coffee: {
    w: 110,
    h: 68,
    turn: 4,
    draw(p) {
      el("rect", { x: 70, y: 51, width: 40, height: 12.5, ...fill(LOOK.paperDeep) }, p);
      el("rect", { x: 70, y: 3, width: 40, height: 48, ...fill(LOOK.paper) }, p);
      el("rect", { x: 70, y: 5.4, width: 37.6, height: 43.2, ...fill(INK) }, p);
      const ends = [95.6, 93.4, 96.6, 94.2, 96, 93.8];
      ends.forEach((to, k) => {
        const y = fl(6.3 + k * 7.08);
        el("rect", { x: 70, y, width: fl(to - 70), height: 6, ...fill(LOOK.paper) }, p);
        el(
          "rect",
          { x: fl(to - 2.8), y: fl(y - 0.4), width: 8.8, height: 6.8, rx: 3.4, ...fill(LOOK.gold) },
          p,
        );
      });
      el("rect", { x: 0, y: 54, width: 72, height: 14, ...fill(LOOK.lilacDeep) }, p);
      el("rect", { x: 3.4, y: 57.2, width: 65.2, height: 7.6, ...fill(INK) }, p);
      el("rect", { x: 0, y: 0, width: 72, height: 54, ...fill(LOOK.lilac) }, p);
      el("rect", { x: 3.8, y: 3.8, width: 64.4, height: 46.4, ...line_(INK, 0.8) }, p);
      word(p, 36, 29.6, "Matchbox", 12.6, INK, 760, "middle");
      word(p, 36, 41.2, "Coffee", 8.6, INK, 500, "middle", ";letter-spacing:0.06em");
    },
  },
  tenants: {
    w: 108,
    h: 98,
    turn: -2,
    draw(p) {
      el("path", { d: "M30 60V98M78 60V98M30 76H78", ...line_(INK, 2.2) }, p);
      el("rect", { x: 0, y: 0, width: 108, height: 66, ...fill(LOOK.mint) }, p);
      el("rect", { x: 0, y: 0, width: 108, height: 17, ...fill(INK) }, p);
      word(p, 8, 12, "Maple Ave", 9.4, LOOK.mint, 700);
      word(p, 7, 47.5, "Tenants", 23, INK, 800, undefined, ";letter-spacing:-0.01em");
      word(p, 8, 59, "We meet Mondays", 6.8, INK, 560);
    },
  },
};

// FriendCorp's window as the homepage draws it on a phone: a bar with the app's name, a band of
// ad spaces, the groups two across and three down, and a line of small print. The open side keeps
// the same cells, sky over field, with the horizon two thirds down.
const LF: Rect = { x: 6, y: 192, w: 348, h: 436 };
const LID = 22;
const BAND = 26;
const FLOOR = 22;
const GAP = 8;
const THEME = {
  paper2: "var(--paper-2)",
  cover: "color-mix(in oklab, var(--paper-2), var(--ink) 9%)",
  face: "color-mix(in oklab, var(--paper-2), var(--ink) 16%)",
  soft: "color-mix(in srgb, var(--ink) 45%, transparent)",
  onInk: "color-mix(in srgb, var(--paper) 86%, transparent)",
};
const squeeze = (n: string) => (n.length > 16 ? `${n.slice(0, 15).trimEnd()}…` : n);

const looks: Make = (w, o, k) => {
  const prev = before(roles, w, o, k, "roles");
  const { w: FW, h: FH } = LF;
  const frame = el("g", {}, w);
  const cellsTop = LID + BAND + GAP;
  const colW = (FW - 2 * (2 + GAP) - GAP) / 2;
  const rowH = (FH - cellsTop - FLOOR - 2 - GAP - 2 * GAP) / 3;
  const cell = (i: number) => ({
    x: 2 + GAP + (i % 2) * (colW + GAP),
    y: cellsTop + Math.floor(i / 2) * (rowH + GAP),
  });

  // The open side, under FriendCorp's window.
  const horizon = LID + BAND + ((FH - LID - BAND - FLOOR) * 2) / 3;
  const open = el("g", {}, frame);
  el("rect", { x: 0, y: 0, width: FW, height: horizon, class: "sk" }, open);
  el("rect", { x: 0, y: horizon, width: FW, height: FH - horizon, class: "fd" }, open);
  const u = Math.min((rowH - 18) / 10.4, colW / 11.6);
  STORY_LOOKS.groups.forEach((g, i) => {
    const c = cell(i);
    const box = u * 10;
    const top = c.y + (rowH - (box + 16)) / 2;
    const d = DRAWN[g.key];
    const s = u / 10;
    const it = el(
      "g",
      {
        transform: `translate(${fl(c.x + colW / 2)} ${fl(top + box / 2)}) rotate(${d.turn}) scale(${fl(s)}) translate(${-d.w / 2} ${-d.h / 2})`,
      },
      open,
    );
    d.draw(it);
    word(open, fl(c.x + colW / 2), fl(top + box + 13), g.place, 10, LOOK.paper, 540, "middle");
  });

  // FriendCorp's window, cut back from the right as the line moves.
  const cut = el("clipPath", { id: "story-looks-cut" }, w);
  const cutR = el("rect", { x: 0, y: -10, width: FW, height: FH + 20 }, cut);
  const corp = el("g", { "clip-path": "url(#story-looks-cut)" }, frame);
  el("rect", { x: 0, y: 0, width: FW, height: FH, style: `fill:${THEME.paper2}` }, corp);
  el("rect", { x: 0, y: 0, width: FW, height: LID, class: "ink" }, corp);
  word(corp, 12, 15, STORY_LOOKS.app, 10.5, THEME.onInk, 520);
  for (let i = 0; i < 3; i++)
    el(
      "rect",
      {
        x: FW - 12 - 6 - i * 11,
        y: LID / 2 - 3,
        width: 6,
        height: 6,
        style: `fill:none;stroke:${THEME.onInk};stroke-width:1.4`,
      },
      corp,
    );
  el("rect", { x: 0, y: LID, width: FW, height: BAND, class: "paper" }, corp);
  el("line", { x1: 0, x2: FW, y1: LID + BAND, y2: LID + BAND, class: "line" }, corp);
  const pat = el(
    "pattern",
    {
      id: "story-hatch",
      width: 7,
      height: 7,
      patternUnits: "userSpaceOnUse",
      patternTransform: "rotate(45)",
    },
    corp,
  );
  el("rect", { width: 7, height: 7, style: `fill:${THEME.paper2}` }, pat);
  el("line", { x1: 0, y1: 0, x2: 0, y2: 7, style: "stroke:var(--ink);stroke-width:1.4" }, pat);
  const adW = (FW - 24 - 2 * 5) / 3;
  for (let i = 0; i < 3; i++) {
    const ax = 12 + i * (adW + 5);
    el(
      "rect",
      {
        x: fl(ax),
        y: LID + 4,
        width: fl(adW),
        height: BAND - 8,
        style: "fill:url(#story-hatch);stroke:var(--ink);stroke-width:1",
      },
      corp,
    );
    el("rect", { x: fl(ax), y: LID + 4, width: 13, height: 10, class: "ink" }, corp);
    word(corp, fl(ax + 2.5), LID + 11.6, "Ad", 7.4, "var(--paper)", 600);
  }
  STORY_LOOKS.groups.forEach((g, i) => {
    const c = cell(i);
    const cg = el("g", { transform: `translate(${fl(c.x)} ${fl(c.y)})` }, corp);
    el("rect", { x: 0, y: 0, width: fl(colW), height: fl(rowH), class: "paper" }, cg);
    const coverH = rowH - 6 - 6 - 6 - 24;
    el(
      "rect",
      { x: 6, y: 6, width: fl(colW - 12), height: fl(coverH), style: `fill:${THEME.cover}` },
      cg,
    );
    const ry = 6 + coverH + 6 + 12;
    el("circle", { cx: 16, cy: fl(ry), r: 10, style: `fill:${THEME.face}` }, cg);
    word(cg, 32, fl(ry - 2), squeeze(g.name), 10.5, "var(--ink-soft)", 600);
    word(cg, 32, fl(ry + 9.5), `Group · ${g.members} members`, 9, THEME.soft, 440);
  });
  el("rect", { x: 0, y: FH - FLOOR, width: FW, height: FLOOR, class: "ink" }, corp);
  word(corp, 12, FH - FLOOR + 14.5, STORY_LOOKS.print, 9.5, THEME.onInk, 480);
  el(
    "rect",
    {
      x: 1,
      y: 1,
      width: FW - 2,
      height: FH - 2,
      style: "fill:none;stroke:var(--ink);stroke-width:2",
    },
    corp,
  );

  // The line, in signal yellow, with its knob held inside the picture.
  const bar = el("g", {}, frame);
  const rule = el("rect", { x: -1.5, y: 0, width: 3, height: FH, class: "sig" }, bar);
  const knob = el("g", {}, bar);
  el("rect", { x: -17, y: -17, width: 34, height: 34, class: "sig" }, knob);
  el(
    "path",
    { d: "M-2.5 -4-6.5 0l4 4M2.5 -4l4 4-4 4", style: `fill:none;stroke:${INK};stroke-width:1.6` },
    knob,
  );
  return {
    draw(t) {
      prev.fade(E(t, 0, 0.5));
      const a = E(t, 0.2, 0.5);
      at(frame, LF.x, LF.y + (1 - a) * 14);
      show(frame, a);
      // From 97% to the middle, a pause with both sides showing, then all the way across.
      const pct = lerp(lerp(97, 50, E(t, 4.4, 1.6)), 0, E(t, 6.8, 1.2));
      const d = (FW * pct) / 100;
      sa(cutR, "width", fl(d));
      at(rule, d, 0);
      at(knob, clamp(d, 17, FW - 17), FH / 2);
      show(bar, E(t, 3.6, 0.4) * (1 - E(t, 8.0, 0.4)));
      return { clips: [], cloud: null };
    },
  };
};

// A straight line from a to b, drawn p of the way.
function seg(n: SVGElement, a: Pt, b: Pt, p: number) {
  sa(n, "d", `M${fl(a[0])} ${fl(a[1])}L${fl(lerp(a[0], b[0], p))} ${fl(lerp(a[1], b[1], p))}`);
  show(n, p > 0.01 ? 1 : 0);
}

// What both endings leave on the open sky: Nia and her PDS at the left, the club and its group
// host at the right, and under each what it keeps.
function owners(o: SVGGElement, k: Kit) {
  const NX = 70;
  const cl = { x: 270, y: 300, w: 140 };
  const [HX] = k.acct(cl);
  const face = avatar(o, 0, 0, 26, "nia");
  const nm = el("g", {}, o);
  txt(nm, 0, 0, "Nia", "t-p t-b", "middle", 13);
  txt(nm, 0, 15, "@nia.example", "t-ps", "middle");
  const thr = el("path", { class: "thread" }, o);
  const pds = server(o, "Nia's PDS", "t-p");
  const posts = tag(o, NX, 562, 56, 22, "Posts", "paper part", 10.5);
  const keeps = ["Members", "Roles"].map((label, i) =>
    tag(o, HX - 32 + i * 64, 562, 60, 22, label, "paper part", 10.5),
  );
  const TOP = 474;
  return {
    NX,
    HX,
    TOP,
    cl,
    posts,
    keeps,
    /** Nia and her PDS, coming in from `a` seconds. */
    nia(t: number, a: number) {
      at(face, NX, lerp(306, 292, E(t, a + 0.2, 0.9)), Math.max(0.01, P(t, a + 0.2, 0.9)));
      show(face, E(t, a + 0.2, 0.3));
      at(nm, NX, lerp(346, 338, E(t, a + 0.6, 0.6)));
      show(nm, E(t, a + 0.6, 0.6));
      at(pds.g, NX, lerp(560, 512, P(t, a, 0.8)));
      show(pds.g, E(t, a, 0.3));
      seg(thr, [NX, 364], [NX, 470], E(t, a + 0.9, 0.7));
    },
    /** The club's cloud, name, host and thread, coming in from `a` seconds. */
    club(t: number, a: number): Pick<Frame, "cloud" | "name" | "host" | "thread"> {
      return {
        cloud: { ...cl, rise: [P(t, a, 1), P(t, a + 0.18, 1), P(t, a + 0.36, 1)] },
        name: { x: cl.x, y: lerp(222, 230, E(t, a + 0.6, 0.6)), o: E(t, a + 0.6, 0.6) },
        host: { x: HX, y: lerp(560, 512, P(t, a + 0.6, 0.8)), o: E(t, a + 0.6, 0.3), label: true },
        thread: { p: E(t, a + 1.2, 0.8), to: [HX, 470] },
      };
    },
  };
}

// A tag that pops when what it holds comes back into view.
function pulse(g: SVGGElement, x: number, y: number, t: number, a: number) {
  at(g, x, y, 1 + Math.sin(Math.PI * lin(t, a, 0.5)) * 0.22);
}

// The club in an app's window: its name, its members and Nia's post.
function clubIn(A: Win, wide: number) {
  const head = el("g", {}, A.c);
  txt(head, 8, 14, `# ${CLUB}`, "t-b", undefined, 8.5);
  const faces = MEMBERS.map((who, i) => avatar(A.c, 13 + i * 9, 29, 5, who));
  const count = txt(A.c, 44, 32, "3 members", "t-s", undefined, 8);
  const post = el("g", {}, A.c);
  avatar(post, 14, 56, 6, "nia");
  el("rect", { x: 24, y: 47, width: wide - 32, height: 18, rx: 9, class: "chip" }, post);
  txt(post, 32, 59, "December pick", undefined, undefined, 9);
  return { head, faces, count, post };
}

// The club meets in a chat app, the app shuts down, and nothing is lost: Nia's post is on her
// PDS, the members and roles on the club's host, and a new app picks it all up.
const owned: Make = (w, o, k) => {
  const prev = before(looks, w, o, k, "looks");
  const S = owners(o, k);
  const { NX, HX, TOP } = S;
  const AX = 112;
  const AW = 136;
  const chat = win(w, {
    x: AX,
    y: 370,
    w: AW,
    h: 100,
    bar: 22,
    title: "Natter",
    small: true,
    tone: "teal",
  });
  const inChat = clubIn(chat, AW);
  const shut = el("g", {}, chat.c);
  el("rect", { x: 0, y: 0, width: AW, height: 78, class: "ink" }, shut);
  txt(shut, AW / 2, 36, "Natter is shutting down", "t-on-ink t-b", "middle", 9);
  txt(shut, AW / 2, 50, "Thanks for chatting", "t-on-ink", "middle", 8.5);
  const next = win(w, { x: AX, y: 370, w: AW, h: 100, bar: 22, title: "Dogear", small: true });
  const inNext = clubIn(next, AW);
  const LEFT: Pt = [AX, 452];
  const RIGHT: Pt = [AX + AW, 452];
  const beams = [
    el("path", { class: "beam beam-ink" }, o),
    el("path", { class: "beam beam-ink" }, o),
  ];
  const docs = [0, 1, 2, 3, 4].map(() => doc(o, 0, 0, "doc doc-on"));
  const fromNia: Pt = [NX + 10, TOP];
  const fromHost: Pt = [HX - 10, TOP];
  return {
    draw(t) {
      prev.fade(E(t, 0.1, 0.6));
      const open = E(t, 0.1, 1);
      S.nia(t, 0.5);
      // The club in the chat app, reading its members and roles from the host.
      const on = E(t, 1.6, 0.6) * (1 - E(t, 5.2, 0.8));
      chat.set(on, E(t, 5.2, 0.8) > 0 ? 30 : 14);
      const linked = E(t, 2.2, 0.5) * (1 - E(t, 5.0, 0.5));
      const relinked = E(t, 9.6, 0.5);
      seg(beams[0], fromNia, LEFT, Math.max(linked, relinked));
      seg(
        beams[1],
        fromHost,
        RIGHT,
        Math.max(E(t, 2.35, 0.5) * (1 - E(t, 5.0, 0.5)), E(t, 9.75, 0.5)),
      );
      fly(docs[0], fromHost, RIGHT, 8, lin(t, 2.6, 0.7));
      show(inChat.head, E(t, 2.6, 0.4));
      inChat.faces.forEach((f, i) => {
        show(f, P(t, 3.0 + i * 0.15, 0.4));
      });
      show(inChat.count, E(t, 3.3, 0.4));
      // Nia posts, and the post goes to her own PDS.
      show(inChat.post, E(t, 3.4, 0.4));
      fly(docs[1], LEFT, fromNia, 8, lin(t, 3.6, 0.7));
      show(S.posts.g, P(t, 4.2, 0.5));
      S.keeps.forEach((kp, i) => {
        show(kp.g, P(t, 2.4 + i * 0.2, 0.5));
      });
      // The app shuts down.
      show(shut, E(t, 4.6, 0.3));
      // What's left: everything still where it was kept.
      pulse(S.posts.g, NX, 562, t, 6.4);
      S.keeps.forEach((kp, i) => {
        pulse(kp.g, HX - 32 + i * 64, 562, t, 6.8 + i * 0.3);
      });
      // A new app, in the same place, picks the club up.
      next.set(E(t, 9.0, 0.6));
      fly(docs[2], fromHost, RIGHT, 8, lin(t, 10.0, 0.7));
      fly(docs[3], fromNia, LEFT, 8, lin(t, 10.15, 0.7));
      fly(docs[4], fromHost, RIGHT, 8, lin(t, 10.4, 0.7));
      show(inNext.head, E(t, 10.3, 0.4));
      inNext.faces.forEach((f, i) => {
        show(f, P(t, 10.6 + i * 0.15, 0.4));
      });
      show(inNext.count, E(t, 10.9, 0.4));
      show(inNext.post, E(t, 11.0, 0.4));
      return {
        onSky: t > 0.5,
        clips: [open > 0 ? mixRect(LF, FULL, open) : null],
        hz: 470,
        ...S.club(t, 0.8),
      };
    },
  };
};

// The club shut in FriendCorp's app with everything in it. The walls come down, Nia's post goes
// to her PDS and the members and roles to the club's host, and then any app can open the club.
const walled: Make = (w, o, k) => {
  const prev = before(looks, w, o, k, "looks");
  const S = owners(o, k);
  const { NX, HX, TOP } = S;
  const BOX: Rect = { x: 30, y: 206, w: 300, h: 222 };
  const A = win(w, { x: BOX.x, y: BOX.y, w: BOX.w, h: BOX.h, bar: 24, title: STORY_LOOKS.app });
  lock(A.g, BOX.x + BOX.w - 22, BOX.y + 5);
  const floor = el("g", {}, w);
  el("rect", { x: BOX.x, y: BOX.y + BOX.h - 22, width: BOX.w, height: 22, class: "ink" }, floor);
  txt(floor, BOX.x + 12, BOX.y + BOX.h - 7.5, STORY_LOOKS.walls, "t-on-ink", undefined, 9.5);
  // The walls, thick, so they can fall away one by one.
  const T = 6;
  const walls = [
    { r: { x: BOX.x - T / 2, y: BOX.y - T / 2, w: BOX.w + T, h: T }, d: [0, -36] },
    { r: { x: BOX.x + BOX.w - T / 2, y: BOX.y - T / 2, w: T, h: BOX.h + T }, d: [36, 0] },
    { r: { x: BOX.x - T / 2, y: BOX.y + BOX.h - T / 2, w: BOX.w + T, h: T }, d: [0, 36] },
    { r: { x: BOX.x - T / 2, y: BOX.y - T / 2, w: T, h: BOX.h + T }, d: [-36, 0] },
  ].map(({ r, d }) => {
    const g = el("g", {}, w);
    el("rect", { x: r.x, y: r.y, width: r.w, height: r.h, class: "ink" }, g);
    return { g, d };
  });
  // Inside: the club, Nia's post, the members and their roles. In the top layer, so it stays put
  // while the window around it goes.
  const X = BOX.x;
  const Y = BOX.y + 24;
  const head = el("g", {}, o);
  txt(head, X + 16, Y + 26, CLUB, "t-b", undefined, 13);
  txt(head, X + 16, Y + 41, "214 members", "t-s");
  const postLabel = txt(o, X + 16, Y + 70, "Posts", "t-s");
  const post = el("g", {}, o);
  avatar(post, X + 26, Y + 89, 9, "nia");
  el("rect", { x: X + 38, y: Y + 80, width: 92, height: 18, rx: 9, class: "chip" }, post);
  txt(post, X + 46, Y + 92.5, "December pick", undefined, undefined, 9);
  const memLabel = txt(o, X + 160, Y + 70, "Members and roles", "t-s");
  const ROLE = ["Admin", "Member", "Member"];
  const people = MEMBERS.map((who, i) => {
    const g = el("g", {}, o);
    const y = Y + 89 + i * 26;
    avatar(g, X + 170, y, 9, who);
    txt(g, X + 184, y + 3.5, PEOPLE[who].name, "t-b", undefined, 9.5);
    tag(g, X + 258, y, 50, 16, ROLE[i], "chip", 8.5);
    return { g, at: [X + 170, y] as Pt };
  });
  const docs = [0, 1, 2, 3, 4, 5, 6].map(() => doc(o, 0, 0, "doc doc-on"));
  // Then any app can open the club: three, stacked, each reading from both.
  const STACK = [
    { x: 108, y: 364, title: "Showbill", tone: "sig" as const },
    { x: 116, y: 377, title: "Dogear", tone: undefined },
    { x: 124, y: 390, title: "Natter", tone: "teal" as const },
  ];
  const AW = 120;
  const apps_ = STACK.map((s) => {
    const W = win(w, {
      x: s.x,
      y: s.y,
      w: AW,
      h: 80,
      bar: 20,
      title: s.title,
      small: true,
      tone: s.tone,
    });
    return { W, in: clubIn(W, AW) };
  });
  const LEFT: Pt = [108, 440];
  const RIGHT: Pt = [124 + AW, 452];
  const beams = [
    el("path", { class: "beam beam-ink" }, o),
    el("path", { class: "beam beam-ink" }, o),
  ];
  const fromNia: Pt = [NX + 10, TOP];
  const fromHost: Pt = [HX - 10, TOP];
  return {
    draw(t) {
      prev.fade(E(t, 0, 0.5));
      // The app, shut tight.
      const box = E(t, 0.2, 0.5);
      const gone = E(t, 4.6, 0.7);
      A.set(box * (1 - gone), 14);
      show(floor, box * (1 - gone));
      walls.forEach((wl_, i) => {
        const u = E(t, 4.4 + i * 0.12, 0.7);
        at(wl_.g, wl_.d[0] * u, wl_.d[1] * u + (1 - box) * 14);
        show(wl_.g, box * (1 - u));
      });
      show(head, E(t, 0.6, 0.4) * (1 - E(t, 5.0, 0.4)));
      show(postLabel, E(t, 0.9, 0.4) * (1 - E(t, 5.0, 0.4)));
      show(memLabel, E(t, 0.9, 0.4) * (1 - E(t, 5.0, 0.4)));
      show(post, E(t, 1.1, 0.4) * (1 - E(t, 5.2, 0.3)));
      people.forEach((p, i) => {
        show(p.g, P(t, 1.4 + i * 0.2, 0.4) * (1 - E(t, 5.3 + i * 0.1, 0.3)));
      });
      // Out in the open: the post to Nia's PDS, the members and roles to the club's host.
      const open = E(t, 4.6, 1.0);
      S.nia(t, 5.0);
      fly(docs[0], [X + 84, Y + 89], fromNia, 30, lin(t, 5.3, 0.9));
      people.forEach((p, i) => {
        fly(docs[1 + i], p.at, fromHost, 24, lin(t, 5.5 + i * 0.15, 0.9));
      });
      show(S.posts.g, P(t, 6.3, 0.5));
      S.keeps.forEach((kp, i) => {
        show(kp.g, P(t, 6.6 + i * 0.3, 0.5));
      });
      // Any app can open the same club.
      apps_.forEach((a, i) => {
        a.W.set(E(t, 9.0 + i * 0.35, 0.5));
        show(a.in.head, E(t, 9.3 + i * 0.35, 0.4));
        a.in.faces.forEach((f) => {
          show(f, E(t, 9.4 + i * 0.35, 0.4));
        });
        show(a.in.count, E(t, 9.5 + i * 0.35, 0.4));
        show(a.in.post, E(t, 9.6 + i * 0.35, 0.4));
      });
      seg(beams[0], fromNia, LEFT, E(t, 10.0, 0.5));
      seg(beams[1], fromHost, RIGHT, E(t, 10.15, 0.5));
      fly(docs[4], fromNia, LEFT, 8, lin(t, 10.5, 0.7));
      fly(docs[5], fromHost, RIGHT, 8, lin(t, 10.65, 0.7));
      fly(docs[6], fromHost, RIGHT, 8, lin(t, 10.9, 0.7));
      return {
        onSky: t > 4.9,
        clips: [open > 0 ? mixRect(BOX, FULL, open) : null],
        hz: lerp(BOX.y + BOX.h, 470, open),
        ...S.club(t, 5.2),
      };
    },
  };
};

// Which ending plays before Start building: "owned", or "walled" with /story/?end=walled.
let END: "owned" | "walled" = "owned";
export const setEnding = (end: string | null) => {
  END = end === "walled" ? "walled" : "owned";
};

const build: Make = (w, o, k) => {
  const prev = before(END === "walled" ? walled : owned, w, o, k, END);
  const A = win(w, { x: 16, y: 190, w: 328, h: 150, bar: 0, sky: 150 });
  const from = prev.F.cloud ?? { x: 180, y: 258, w: 130 };
  return {
    draw(t) {
      // The open sky narrows to a window again, and the club's cloud settles into it.
      prev.fade(E(t, 0, 0.5));
      const u = E(t, 0, 0.9);
      const gone = 1 - E(t, 0, 0.4);
      A.set(E(t, 0.5, 0.4), 0);
      return {
        onSky: t < 0.35,
        clips: [mixRect(FULL, { x: 16, y: 190, w: 328, h: 150 }, u)],
        hz: lerp(470, 330, u),
        cloud: { x: lerp(from.x, 180, u), y: lerp(from.y, 258, u), w: lerp(from.w, 130, u) },
        name: prev.F.name ? { ...prev.F.name, o: gone } : undefined,
        host: prev.F.host ? { ...prev.F.host, o: gone } : undefined,
        thread: prev.F.thread ? { ...prev.F.thread, p: gone } : undefined,
      };
    },
  };
};

/** Each scene's drawing, by its id in src/content/story.ts. */
export const MAKERS: Record<string, Make> = {
  you,
  everywhere,
  account,
  files,
  post,
  gather,
  apps,
  move,
  roles,
  looks,
  owned,
  walled,
  build,
};

export type { Row, Win };

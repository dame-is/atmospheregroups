// What each of the story's scenes draws. A scene builds its marks once and then sets them for
// any moment t seconds in, so it can pause, go back or show its last frame. Positions are in a
// 360 wide frame (player.ts fits it to the screen), and the captions' timings are in
// src/content/story.ts.

import { STORY_SCENES } from "@/content/story";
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
const durOf = (id: string) => STORY_SCENES.find((s) => s.id === id)?.dur ?? 0;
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

const layers: Make = (w, o, k) => {
  const A = win(w, { x: 16, y: 190, w: 328, h: 426, bar: 0, sky: 426 });
  const cl = { x: 180, y: 410, w: 250 };
  const PARTS = [
    { key: "members", words: "Members", at: [66, 284] as Pt, to: [-0.3, -0.36] as Pt | null },
    { key: "roles", words: "Roles", at: [300, 284] as Pt, to: [0.05, 0.12] as Pt | null },
    { key: "account", words: "Account", at: [292, 548] as Pt, to: null },
    { key: "rules", words: "Rules", at: [60, 548] as Pt, to: [-1.18, 0.4] as Pt | null },
  ];
  const L = PARTS.map((l) => {
    const g = el("g", { class: "hot", "data-hot": l.key }, o);
    const ln = el("path", { class: "line", style: "stroke:#f1eee6;stroke-width:1.2" }, g);
    const box = tag(g, l.at[0], l.at[1], l.words.length * 7.4 + 24, 26, l.words, "paper part", 12);
    const to = l.to ? k.onCloud(cl, l.to) : k.acct(cl);
    sa(ln, "d", `M${l.at[0]} ${l.at[1]}L${fl(to[0])} ${fl(to[1])}`);
    // A dot where the line lands, but the account has its own.
    if (l.to) el("circle", { cx: fl(to[0]), cy: fl(to[1]), r: 2.6, style: "fill:#f1eee6" }, g);
    return { g, box: box.box };
  });
  const beats = [0.3, 2.6, 5.0, 7.4];
  const subs = STORY_SCENES.find((s) => s.id === "layers")?.subs ?? [];
  let pick = -1;
  return {
    draw(t) {
      A.set(E(t, 0, 0.5), 0);
      const all = t >= 9.6 && pick < 0;
      const on = pick >= 0 ? pick : beats.reduce((n, b, i) => (t >= b ? i : n), 0);
      L.forEach((l, i) => {
        show(l.g, E(t, beats[i], 0.4) * (on === i || all ? 1 : 0.55));
        sa(l.box, "class", on === i && !all ? "sig part" : "paper part");
      });
      const dim = (i: number) => (all || on === i ? 1 : 0.16);
      return {
        clips: [A.clipNow],
        hz: 640,
        cloud: {
          ...cl,
          hi: [dim(0), dim(1), dim(2), dim(2)],
          rules: E(t, 7.4, 0.5) * (all || on === 3 ? 1 : 0.4),
        },
      };
    },
    tap(key) {
      pick = PARTS.findIndex((p) => p.key === key);
    },
    sub: () => (pick >= 0 ? (subs[pick]?.[1] ?? null) : null),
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

// Both kinds of account side by side, then a new app that gets the whole club at once.
const owned: Make = (w, o, k) => {
  const prev = before(roles, w, o, k, "roles");
  // The roles window opens up into the sky.
  const ROLES: Rect = { x: 16, y: 214, w: 328, h: 246 };
  const NX = 96;
  const face = avatar(o, 0, 0, 26, "nia");
  const nm = el("g", {}, o);
  txt(nm, 0, 0, "Nia", "t-p t-b", "middle", 13);
  txt(nm, 0, 15, "@nia.example", "t-ps", "middle");
  const thr = el("path", { class: "thread" }, o);
  const pds = server(o, "Nia's PDS", "t-p");
  const toks = [0, 1, 2].map(() => doc(o, 0, 0, "doc doc-on"));
  const posts = tag(o, NX, 562, 60, 22, "Posts", "paper part", 10.5);
  const cl = { x: 256, y: 300, w: 150 };
  const [ax] = k.acct(cl);
  const keeps = ["Members", "Roles"].map((label, i) =>
    tag(o, ax - 34 + i * 68, 562, 64, 22, label, "paper part", 10.5),
  );
  const A = win(w, { x: 118, y: 372, w: 124, h: 100, bar: 22, title: "New app", small: true });
  const club = el("g", {}, A.c);
  txt(club, 10, 16, CLUB, "t-b", undefined, 9);
  const faces = MEMBERS.map((who, i) => avatar(A.c, 18 + i * 20, 38, 8, who));
  const count = txt(A.c, 10, 64, "3 members, with roles", "t-s", undefined, 8.5);
  return {
    draw(t) {
      prev.fade(E(t, 0.1, 0.6));
      const open = E(t, 0.1, 1);
      at(face, NX, lerp(306, 292, E(t, 0.7, 0.9)), Math.max(0.01, P(t, 0.7, 0.9)));
      show(face, E(t, 0.7, 0.3));
      at(nm, NX, lerp(346, 338, E(t, 1.3, 0.6)));
      show(nm, E(t, 1.3, 0.6));
      // Rising where Nia's PDS window was.
      at(pds.g, NX, lerp(560, 512, P(t, 0.5, 0.8)));
      show(pds.g, E(t, 0.5, 0.3));
      const th = E(t, 2.0, 0.8);
      sa(thr, "d", `M${NX} 364L${NX} ${fl(lerp(364, 470, th))}`);
      show(thr, th > 0.01 ? 1 : 0);
      toks.forEach((tok, i) => {
        fly(tok, [NX - 36 + i * 36, 300], [NX, 478], 10, lin(t, 2.6 + i * 0.35, 0.8));
      });
      show(posts.g, P(t, 3.7, 0.5));
      keeps.forEach((kp, i) => {
        show(kp.g, P(t, 6.9 + i * 0.3, 0.5));
      });
      A.set(E(t, 8.6, 0.6));
      show(club, E(t, 9.0, 0.4));
      faces.forEach((f, i) => {
        show(f, P(t, 9.3 + i * 0.3, 0.5));
      });
      show(count, E(t, 10.3, 0.4));
      return {
        onSky: t > 0.5,
        clips: [open > 0 ? mixRect(ROLES, FULL, open) : null],
        hz: 470,
        cloud: { ...cl, rise: [P(t, 4.2, 1), P(t, 4.38, 1), P(t, 4.56, 1)] },
        name: { x: cl.x, y: lerp(220, 228, E(t, 5.0, 0.6)), o: E(t, 5.0, 0.6) },
        host: { x: ax, y: lerp(560, 512, P(t, 5.6, 0.8)), o: E(t, 5.6, 0.3), label: true },
        thread: { p: E(t, 6.2, 0.8), to: [ax, 470] },
      };
    },
  };
};

const build: Make = (w, o, k) => {
  const prev = before(owned, w, o, k, "owned");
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
  layers,
  roles,
  owned,
  build,
};

export type { Row, Win };

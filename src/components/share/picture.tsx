import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactElement } from "react";
import type { Card } from "@/lib/share/cards";
import { type Face, SIZE } from "@/lib/share/fit";
import { AsNow } from "./AsNow";
import { Night } from "./Night";
import { OpenSky } from "./OpenSky";
import { Paper } from "./Paper";
import { FONT } from "./parts";
import { Signal } from "./Signal";
import { Split } from "./Split";

// The share pictures: what a link to a page shows when it's shared. What
// each says is in src/lib/share/cards.ts, and this draws it, at build time,
// as a PNG.
//
// There are several ways of drawing them here, each a whole look carried
// across every kind of page, because Dame hasn't picked one yet
// (2026-11-30): they're all shown side by side at /share-options/, which
// isn't part of the launch. PICKS says which one each kind of page uses in
// the meantime. Once one is picked, the rest can go.

export interface Design {
  /** Its name in addresses: /share-options/<id>/. */
  id: string;
  name: string;
  /** What it is, in a sentence, for the page that shows them all. */
  about: string;
  draw: (props: { card: Card }) => ReactElement;
}

export const DESIGNS: Design[] = [
  {
    id: "open-sky",
    name: "Open sky",
    about:
      "The landing page once the group is set free: the title in giant letters standing on the horizon, and the groups out in their own colors.",
    draw: OpenSky,
  },
  {
    id: "paper",
    name: "Paper",
    about:
      "A sheet of the reading pages: paper and ink, the column rules, the running head, and the foot's color bar and registration mark.",
    draw: Paper,
  },
  {
    id: "night",
    name: "Night",
    about:
      "The site by night: stars over everything, the title in paper white, a few groups up among the stars and the night's field along the bottom.",
    draw: Night,
  },
  {
    id: "split",
    name: "Split",
    about:
      "The page's words on paper, beside a window of sky over the field with one group out in it. Each page has a different group.",
    draw: Split,
  },
  {
    id: "signal",
    name: "Signal",
    about:
      "The mustard, all of it, with ink on it and the mark's cloud coming in from the corner. The loudest of them in a feed.",
    draw: Signal,
  },
  {
    id: "as-now",
    name: "As it is now",
    about:
      "The picture every page shared until now, with each page's own words in it. Here to compare the others with.",
    draw: AsNow,
  },
];

// Which design each kind of page's picture is drawn in, until Dame picks:
// the landing page's, the spec's and the lists', and a lexicon's. A page can
// have one of its own, by its path, under `pages`: { "/projects/": "paper" }.
export const PICKS: Record<Card["kind"], string> & { pages: Record<string, string> } = {
  home: "open-sky",
  page: "open-sky",
  lexicon: "open-sky",
  pages: {},
};

/** The design a card's picture is drawn in. */
export function pickFor(card: Card): string {
  return PICKS.pages[card.path] ?? PICKS[card.kind];
}

const FACES = Object.keys(FONT) as Face[];
const fonts = FACES.map((face) => ({
  name: FONT[face],
  data: readFileSync(join(process.cwd(), `assets/share/RobotoFlex-${face}.ttf`)),
  style: "normal" as const,
}));

/** A card's picture, in the design picked for its kind of page, or in `design`. */
export function picture(card: Card, design: string = pickFor(card)): ImageResponse {
  const found = DESIGNS.find((d) => d.id === design);
  if (!found) throw new Error(`No share picture design called "${design}"`);
  const Draw = found.draw;
  return new ImageResponse(<Draw card={card} />, { ...SIZE, fonts });
}

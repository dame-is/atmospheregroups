import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactElement } from "react";
import { PAGES } from "@/content/pages";
import type { Card } from "@/lib/share/cards";
import { type Face, SIZE } from "@/lib/share/fit";
import { OpenSky } from "./OpenSky";
import { Paper } from "./Paper";
import { FONT } from "./parts";
import { Signal } from "./Signal";

// The share pictures: what a link to a page shows when it's shared. What
// each says is in src/lib/share/cards.ts, and this draws it, at build time,
// as a PNG.
//
// There are three designs, each a whole look that can draw any kind of page.
// Dame picked which page gets which on 2026-11-30, from six drawn side by
// side (the other three were the night sky, the words beside a window of
// sky, and the one picture every page had shared until then):
//
// - Open sky (OpenSky.tsx) for the landing page and the projects directory,
//   the two that make the case.
// - Paper (Paper.tsx) for the spec's page and every lexicon's, the ones
//   people read.
// - Signal (Signal.tsx) for the two lists of lexicons.

type Draw = (props: { card: Card }) => ReactElement;

// The design for each kind of page, and for the pages that have one of their
// own, by path. A page of the site that's named in neither is drawn like the
// landing page.
const BY_KIND: Record<Card["kind"], Draw> = {
  home: OpenSky,
  page: OpenSky,
  lexicon: Paper,
};
const BY_PAGE: Record<string, Draw> = {
  [PAGES.spec.href]: Paper,
  [PAGES.specLexicons.href]: Signal,
  [PAGES.published.href]: Signal,
};

const FACES = Object.keys(FONT) as Face[];
const fonts = FACES.map((face) => ({
  name: FONT[face],
  data: readFileSync(join(process.cwd(), `assets/share/RobotoFlex-${face}.ttf`)),
  style: "normal" as const,
}));

/** A drawing as a PNG, with the pictures' fonts. */
export function render(drawing: ReactElement): ImageResponse {
  return new ImageResponse(drawing, { ...SIZE, fonts });
}

/** A card's picture, in the design picked for its page. */
export function picture(card: Card): ImageResponse {
  const Design = BY_PAGE[card.path] ?? BY_KIND[card.kind];
  return render(<Design card={card} />);
}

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

// Draws each page's share picture from its card, as a PNG at build time. Three designs, any of
// which can draw any page: OpenSky for the landing page, the projects directory and Start
// building, Paper for the spec and every lexicon, and Signal for the two lists of lexicons.

type Draw = (props: { card: Card }) => ReactElement;

// The design for each kind of page, overridden by path for the pages that have their own.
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

/** A card's picture, in the design picked for its page. */
export function picture(card: Card): ImageResponse {
  const Design = BY_PAGE[card.path] ?? BY_KIND[card.kind];
  return new ImageResponse(<Design card={card} />, { ...SIZE, fonts });
}

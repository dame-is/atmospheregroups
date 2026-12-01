// What each page's share picture says, and where it's served. The words come from the page's own
// (copy.ts, pages.ts, a lexicon's schema), so the picture can't drift from its page. The landing
// page's is /share.png, also used for any page without a card, such as the docs; the rest are
// under /share/, named after the page's path. src/components/share/ draws them.

import { OPENING, WAYS } from "@/components/landing/copy";
import { PAGES } from "@/content/pages";
import { allLexicons, type Lexicon, opening, whatItIs } from "@/lib/lexicons";
import { draftLexicons } from "@/lib/proposal";
import { site } from "@/lib/site";
import { SIZE } from "./fit";

export interface Card {
  /** The page it's for, by its path on the site: "/", "/spec/". */
  path: string;
  /** What kind of page it is, which says how a picture lays it out. */
  kind: "home" | "page" | "lexicon";
  /** The big words: the page's top line, or the last part of a lexicon's name. */
  title: string;
  /** A lexicon's name up to its last part: "org.atgrp." */
  prefix?: string;
  /** A sentence that says what the page is. It may run long, as a schema's does. */
  line: string;
  /** What the page is in a few words, where the title doesn't say. */
  note?: string;
}

const HOME: Card = {
  path: "/",
  kind: "home",
  title: OPENING[1].title,
  line: site.about,
};

function lexiconCard(lexicon: Lexicon): Card {
  const dot = lexicon.id.lastIndexOf(".") + 1;
  const what = whatItIs(lexicon);
  return {
    path: lexicon.href,
    kind: "lexicon",
    title: lexicon.id.slice(dot),
    prefix: lexicon.id.slice(0, dot),
    // Without a description the line says what the schema is, and the note is left out so that
    // isn't said twice.
    line: lexicon.description ?? what.sentence,
    note: lexicon.description ? what.short : undefined,
  };
}

let all: Card[] | undefined;

/** Every page's card, the landing page's first. */
export function cards(): Card[] {
  all ??= [
    HOME,
    {
      path: PAGES.spec.href,
      kind: "page",
      title: PAGES.spec.picture,
      // What the landing page's Get started says the spec holds.
      line: WAYS.spec.line,
    },
    {
      path: PAGES.specLexicons.href,
      kind: "page",
      title: PAGES.specLexicons.picture,
      line: PAGES.specLexicons.line,
    },
    {
      path: PAGES.published.href,
      kind: "page",
      title: PAGES.published.title,
      line: PAGES.published.line,
    },
    {
      path: PAGES.projects.href,
      kind: "page",
      title: PAGES.projects.heading,
      line: PAGES.projects.line,
    },
    {
      path: PAGES.build.href,
      kind: "page",
      title: PAGES.build.title,
      // What the landing page's Get started says the page is, like the spec's.
      line: WAYS.build.line,
    },
    ...draftLexicons().map(lexiconCard),
    ...allLexicons().map(lexiconCard),
  ];
  return all;
}

export function cardFor(path: string): Card | undefined {
  return cards().find((c) => c.path === path);
}

// The picture's file name under /share/: the path with slashes turned to hyphens, so
// /spec/lexicons/ is spec-lexicons.png.
export function fileOf(card: Card): string {
  return `${card.path.replace(/^\/|\/$/g, "").replaceAll("/", "-")}.png`;
}

/** Where a page's picture is served. */
export function pictureUrl(card: Card): string {
  return card.path === HOME.path ? "/share.png" : `/share/${fileOf(card)}`;
}

const sentence = (s: string) => (/[.!?…]$/.test(s) ? s : `${s}.`);

// The picture's alt text: the site's name and the card's words. A long line is cut to its
// opening, as the picture cuts it.
export function altOf(card: Card): string {
  const title = `${card.prefix ?? ""}${card.title}`;
  return [site.name, title, card.note, opening(card.line, 180)]
    .filter((s): s is string => Boolean(s))
    .map(sentence)
    .join(" ");
}

/** A page's picture, as its metadata names it. A page without a card gets the landing page's. */
export function pictureOf(path: string) {
  const card = cardFor(path) ?? HOME;
  return { url: pictureUrl(card), ...SIZE, alt: altOf(card), type: "image/png" };
}

// What a page says about itself outside the page: its tab's title, its
// sentence in search results, and what a link to it looks like when it's
// shared. A page says its own title and description, and this fills in the
// rest the same way for every page.
//
// It's a helper rather than something the root layout hands down, because
// Next merges metadata one whole field at a time: a page that named its own
// share picture under `openGraph` would lose everything else the layout put
// there. So a page that wants a picture of its own takes the lot from here.

import type { Metadata } from "next";
import { markdownHref } from "@/lib/nav";
import { pictureOf } from "@/lib/share/cards";
import { site } from "@/lib/site";

// What every shared link carries, whatever the page.
export const SHARED = { type: "website", siteName: site.name, locale: "en" } as const;

export interface PageWords {
  /**
   * The page's name, as its tab shows it before the site's name. Left out,
   * the page goes by the site's own title, as the landing page does.
   */
  title?: string;
  /**
   * What a shared link calls it, where that's not its name: a page whose top
   * line says more than its name does. It's used whole, so it should make
   * sense with nothing after it.
   */
  shareTitle?: string;
  /** A sentence for search results and link previews. */
  description: string;
  /** The page's path on the site, which says which share picture is its own. */
  path: string;
  /**
   * For a page that only sends people on (src/components/Redirect.tsx). A
   * link preview reads the page before it's sent anywhere, so the page says
   * what the one at `path` says, shows its picture, and gives that page's
   * address as the one being shared. Search engines are told to leave it
   * out, and it names no address of its own.
   */
  moved?: boolean;
}

/** A page's metadata: its title and description, its address and its picture. */
export function pageMeta({ title, shareTitle, description, path, moved }: PageWords): Metadata {
  return {
    ...(title ? { title } : {}),
    description,
    // "./" is the page's own address, whatever it was reached by. Every page
    // with an address of its own also has a copy in Markdown, beside it
    // (src/lib/markdown.ts), named here as an alternate of that type, which
    // is how an agent finds it.
    alternates: moved ? {} : { canonical: "./", types: { "text/markdown": markdownHref(path) } },
    openGraph: {
      ...SHARED,
      // Left unset, the tab's title is used, with the site's name after it.
      ...(shareTitle ? { title: { absolute: shareTitle } } : {}),
      url: moved ? path : "./",
      images: [pictureOf(path)],
    },
    ...(moved ? { robots: { index: false, follow: false } } : {}),
  };
}

/** The same for a page with no address of its own: the one for a missing page. */
export function addresslessMeta({
  title,
  description,
}: {
  title: string;
  description: string;
}): Metadata {
  return {
    title,
    description,
    alternates: {},
    openGraph: { ...SHARED, images: [pictureOf("/")] },
  };
}

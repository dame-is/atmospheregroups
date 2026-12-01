// What a page says about itself outside the page: its tab's title, its search result and its link
// preview. A page gives its title and description, and this fills in the rest.
//
// A helper rather than layout metadata, because Next merges metadata one top-level field at a time:
// a page that set its own share picture under `openGraph` would lose the rest the layout put there.

import type { Metadata } from "next";
import { markdownHref } from "@/lib/nav";
import { pictureOf } from "@/lib/share/cards";
import { site } from "@/lib/site";

// What every shared link carries, whatever the page.
export const SHARED = { type: "website", siteName: site.name, locale: "en" } as const;

export interface PageWords {
  /**
   * The page's name, as its tab shows it before the site's name. Left out, the page goes by the
   * site's own title, as the landing page does.
   */
  title?: string;
  /**
   * What a shared link calls it, where that's not its name. It's used whole, so it should make
   * sense with nothing after it.
   */
  shareTitle?: string;
  /** A sentence for search results and link previews. */
  description: string;
  /** The page's path on the site, which says which share picture is its own. */
  path: string;
  /**
   * For a page that only sends people on (src/components/Redirect.tsx). A link preview reads the
   * page before it's sent anywhere, so the page says what the one at `path` says, shows its
   * picture, and gives that page's address. It's noindex and names no address of its own.
   */
  moved?: boolean;
}

/** A page's metadata: its title and description, its address and its picture. */
export function pageMeta({ title, shareTitle, description, path, moved }: PageWords): Metadata {
  return {
    ...(title ? { title } : {}),
    description,
    // "./" is the page's own address, however it was reached. The page's Markdown copy
    // (src/lib/markdown.ts) is named as an alternate, which is how an agent finds it.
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

import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

// Open to every crawler. Until the launch build (SITE_INDEXABLE=true), every
// page carries a noindex tag instead (see the root layout), and that's what
// keeps the site out of search. A crawler has to be let in to read the tag:
// shut out by robots.txt, it never sees it, and a search engine can still
// list a page's bare address from links to it elsewhere. Until 2026-12-01
// robots.txt shut everyone out before launch, while people were already
// sharing links to the site. The sitemap is named once the site may be
// indexed.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(site.indexable ? { sitemap: `${site.url}/sitemap.xml` } : {}),
  };
}

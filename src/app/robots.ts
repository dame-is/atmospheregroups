import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

// Open to every crawler. Unless SITE_INDEXABLE=true, every page carries a noindex tag instead
// (root layout), and a crawler must be let in to read it: blocked by robots.txt it never sees the
// tag, and a search engine can still list a bare address from links elsewhere. The sitemap is
// listed only once the site may be indexed.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(site.indexable ? { sitemap: `${site.url}/sitemap.xml` } : {}),
  };
}

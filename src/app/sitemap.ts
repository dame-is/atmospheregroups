import type { MetadataRoute } from "next";
import { AUDIENCES, audienceHref } from "@/content/audiences";
import { DOC_PAGES } from "@/content/docs";
import { allLexicons } from "@/lib/lexicons";
import { site } from "@/lib/site";

export const dynamic = "force-static";

// The site's own pages. The directions and the first pass are kept for
// reference and left out, as they're marked noindex.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    ...AUDIENCES.map(audienceHref),
    "/projects/",
    ...DOC_PAGES.map((p) => p.href),
    ...allLexicons().map((l) => l.href),
  ];
  return [...new Set(paths)].map((path) => ({ url: `${site.url}${path}` }));
}

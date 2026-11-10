import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

// Only the home page for now. The lexicon reference was listed here too, and
// comes back (`"/reference/lexicons/", ...allLexicons().map((l) => l.href)`
// from @/lib/lexicons) when its pages stop sending people to the old docs
// (src/app/[...notReady]/page.tsx).
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/"];
  return paths.map((path) => ({ url: `${site.url}${path}` }));
}

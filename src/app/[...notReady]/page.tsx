import type { Metadata } from "next";
import { Redirect } from "@/components/Redirect";
import { AUDIENCES } from "@/content/audiences";
import { allLexicons } from "@/lib/lexicons";
import { EXTERNAL } from "@/lib/nav";

// The docs, the lexicon reference, the audience pages and the projects
// directory aren't ready to show yet. Their pages are parked in
// src/app/(site)/_not-ready/ (a folder starting with an underscore isn't a
// route), and until they come back this page stands in at each of their
// addresses and sends people to the current docs at docs.opensocial.fyi. The
// links in the landing page directions keep their real addresses and still
// lead somewhere.
//
// To bring a section back, move its folder from _not-ready/ into (site)/,
// take its addresses out of the list below, and add any of its pages that
// belong in the sitemap back to src/app/sitemap.ts.

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    "docs",
    "projects",
    "reference/lexicons",
    ...allLexicons().map((l) => l.href.slice(1, -1)),
    ...AUDIENCES.map((a) => `for/${a.slug}`),
  ].map((path) => ({ notReady: path.split("/") }));
}

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Draft copy. It only shows for a moment, or where a browser blocks the
// redirect.
export default function NotReady() {
  return (
    <main id="content" className="wrap prose">
      <Redirect to={EXTERNAL.oldDocs} />
      <p>
        This part of the site isn't ready yet. Until it is, the docs are at{" "}
        <a href={EXTERNAL.oldDocs}>docs.opensocial.fyi</a>.
      </p>
    </main>
  );
}

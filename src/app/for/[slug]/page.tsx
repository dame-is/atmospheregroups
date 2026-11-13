import type { Metadata } from "next";
import { Redirect } from "@/components/Redirect";

// The audience pages used to sit under /for/, with the app makers' and the
// organizers' pages at /for/builders/ and /for/organizers/. They're at the
// top of the site now, at addresses that match the doors' names. These pages
// send anyone with an old link on to the new one (src/components/Redirect.tsx).
const MOVED: Record<string, string> = {
  builders: "/app-makers/",
  organizers: "/community-organizers/",
  "friends-and-family": "/friends-and-family/",
};

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(MOVED).map((slug) => ({ slug }));
}

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Only shows for a moment, or where a browser blocks the redirect.
export default async function Moved({ params }: Props) {
  const to = MOVED[(await params).slug];
  return (
    <main id="content">
      <Redirect to={to} />
      <p>
        This page has moved to <a href={to}>{to}</a>.
      </p>
    </main>
  );
}

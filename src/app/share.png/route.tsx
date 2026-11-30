import { picture } from "@/components/share/picture";
import { cards } from "@/lib/share/cards";

// The landing page's share picture: what a link to the site shows when it's
// shared, and what a page with no picture of its own shows too. The other
// pages' are under /share/ (src/app/share/[name]/route.tsx). What it says is
// in src/lib/share/cards.ts and how it's drawn in src/components/share/,
// from the copy, at build time.
//
// It's a route at /share.png rather than Next's opengraph-image convention,
// which writes a file with no extension: a static host can't tell that's a
// PNG, and with trailing slashes on, it sends the address on to one with a
// slash after it, which doesn't exist.

export const dynamic = "force-static";

export function GET() {
  return picture(cards()[0]);
}

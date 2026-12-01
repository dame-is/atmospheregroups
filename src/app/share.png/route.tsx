import { picture } from "@/components/share/picture";
import { cards } from "@/lib/share/cards";

// The landing page's share picture, also used by any page without its own; the others are under
// /share/.
//
// A route rather than Next's opengraph-image convention, which writes a file with no extension:
// a static host can't tell it's a PNG, and with trailing slashes on it redirects to the address
// with a slash after it, which doesn't exist.

export const dynamic = "force-static";

export function GET() {
  return picture(cards()[0]);
}

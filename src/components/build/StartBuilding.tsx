import Link from "next/link";
import { Icon } from "@/components/Icon";
import { BUILD_HREF } from "@/lib/nav";
import { START_BUILDING } from "./words";

// The way to Start building (BUILD_HREF) in the phone menu of both running
// heads, the site's Head.tsx and Frame.tsx, which Liftoff uses: a block in
// signal mustard, its name over a line, with an arrow at the right. Each
// head styles it in its own stylesheet, through `className` and the parts
// marked data-ai.
//
// Until 2026-12-01 it was a button that copied the agent prompt, which
// turned to ink once it had copied. The landing page's Get started drew one
// the same way under the spec's card, until Start building took the card
// itself (Ways in src/components/landing/Parts.tsx).
export function StartBuilding({ className }: { className: string }) {
  return (
    <Link href={BUILD_HREF} className={className}>
      <span data-ai="title">{START_BUILDING.title}</span>
      <span data-ai="note">{START_BUILDING.note}</span>
      <Icon name="arrow" size={26} />
    </Link>
  );
}

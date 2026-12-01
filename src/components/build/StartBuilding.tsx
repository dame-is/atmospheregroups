import Link from "next/link";
import { Icon } from "@/components/Icon";
import { BUILD_HREF } from "@/lib/nav";
import s from "./start-building.module.css";
import { START_BUILDING } from "./words";

// The way to Start building (BUILD_HREF), as a block in signal mustard: its
// name over a line, with an arrow at the right. It's in the phone menu of
// both running heads (the site's Head.tsx, and Frame.tsx, which Liftoff
// uses), each styling it in its own stylesheet through `className` and the
// parts marked data-ai, and under the spec's card in the landing page's Get
// started, where it takes the styles here.
//
// Until 2026-12-01 it was a button that copied the agent prompt, which
// turned to ink once it had copied. Dame asked on 2026-11-25 for the button
// on a page to look like the one in the menu, so the two read as one thing,
// and they still do.
export function StartBuilding({ className = s.block }: { className?: string }) {
  return (
    <Link href={BUILD_HREF} className={className}>
      <span data-ai="title">{START_BUILDING.title}</span>
      <span data-ai="note">{START_BUILDING.note}</span>
      <Icon name="arrow" size={26} />
    </Link>
  );
}

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { BUILD_HREF } from "@/lib/nav";
import { START_BUILDING } from "./words";

// The link to Start building (BUILD_HREF) in the phone menu of both heads, Head.tsx and the
// landing page's Frame.tsx. Each styles it in its own stylesheet, through `className` and the
// parts marked data-ai.
export function StartBuilding({ className }: { className: string }) {
  return (
    <Link href={BUILD_HREF} className={className}>
      <span data-ai="title">{START_BUILDING.title}</span>
      <span data-ai="note">{START_BUILDING.note}</span>
      <Icon name="arrow" size={26} />
    </Link>
  );
}

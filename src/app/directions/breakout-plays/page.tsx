import type { Metadata } from "next";
import { BreakoutPlays } from "@/components/directions/breakout/BreakoutPlays";

// The second Breakout: it plays on its own and scrolls like an ordinary page.
// The first, where scrolling moves the type, is at /directions/breakout/.
export const metadata: Metadata = {
  title: "Breakout, on its own · Directions",
};

export default function BreakoutPlaysPage() {
  return <BreakoutPlays />;
}

import type { Metadata } from "next";
import { BreakoutPlays } from "@/components/directions/breakout/BreakoutPlays";

// Breakout's Autoplay version: it plays on its own and scrolls like an
// ordinary page. The Scroll version, where scrolling moves the type, is at
// /directions/breakout/.
export const metadata: Metadata = {
  title: "Breakout, autoplay · Directions",
};

export default function BreakoutPlaysPage() {
  return <BreakoutPlays />;
}

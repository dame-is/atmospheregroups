import type { Metadata } from "next";
import { Breakout } from "@/components/directions/breakout/Breakout";

export const metadata: Metadata = {
  title: "Breakout, scroll · Directions",
};

export default function BreakoutPage() {
  return <Breakout />;
}

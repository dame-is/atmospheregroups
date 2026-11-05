import type { Metadata } from "next";
import { Breakout } from "@/components/directions/breakout/Breakout";

export const metadata: Metadata = {
  title: "Breakout · Directions",
};

export default function BreakoutPage() {
  return <Breakout />;
}

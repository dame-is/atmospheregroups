import type { Metadata } from "next";
import { Liftoff } from "@/components/directions/liftoff/Liftoff";
import { agentPrompt } from "@/content/prompts";

// Liftoff: Breakout and Orbit as one page. Breakout's poster, playing on its
// own like Orbit's stories, with Orbit's people in the picture.
export const metadata: Metadata = {
  title: "Liftoff · Directions",
};

export default function LiftoffPage() {
  return <Liftoff prompt={agentPrompt("start").text} />;
}

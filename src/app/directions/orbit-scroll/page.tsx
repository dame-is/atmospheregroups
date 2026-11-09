import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import { Orbit } from "@/components/directions/orbit/Orbit";

// The earlier Orbit, the one you scroll. Same type as Orbit: one grotesk for
// everything. It's off the switcher; the list of directions links to it.
const sans = Host_Grotesk({ subsets: ["latin"], variable: "--orbit-sans" });

export const metadata: Metadata = {
  title: "Orbit, scrolling · Directions",
};

export default function Page() {
  return (
    <div className={`${sans.variable}`}>
      <Orbit />
    </div>
  );
}

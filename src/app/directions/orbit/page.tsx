import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import { Orbit } from "@/components/directions/orbit/Orbit";

// Orbit's own type: one grotesk for everything, words, numbers and notes.
const sans = Host_Grotesk({ subsets: ["latin"], variable: "--orbit-sans" });

export const metadata: Metadata = {
  title: "Orbit · Directions",
};

export default function Page() {
  return (
    <div className={`${sans.variable}`}>
      <Orbit />
    </div>
  );
}

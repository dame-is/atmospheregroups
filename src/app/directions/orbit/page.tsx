import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import { OrbitSteps } from "@/components/directions/orbit/OrbitSteps";

// Orbit's own type: one grotesk for everything, words, numbers and notes.
const sans = Host_Grotesk({ subsets: ["latin"], variable: "--orbit-sans" });

export const metadata: Metadata = {
  title: "Orbit · Directions",
};

export default function Page() {
  return (
    <div className={`${sans.variable}`}>
      <OrbitSteps />
    </div>
  );
}

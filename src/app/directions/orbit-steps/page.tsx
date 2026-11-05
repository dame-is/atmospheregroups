import type { Metadata } from "next";
import { Fragment_Mono, Host_Grotesk } from "next/font/google";
import { OrbitSteps } from "@/components/directions/orbit/OrbitSteps";

// Same type as Orbit: a refined grotesk for words, a Swiss-style mono for notes.
const sans = Host_Grotesk({ subsets: ["latin"], variable: "--orbit-sans" });
const mono = Fragment_Mono({ subsets: ["latin"], weight: "400", variable: "--orbit-mono" });

export const metadata: Metadata = {
  title: "Orbit, stepped · Directions",
};

export default function Page() {
  return (
    <div className={`${sans.variable} ${mono.variable}`}>
      <OrbitSteps />
    </div>
  );
}

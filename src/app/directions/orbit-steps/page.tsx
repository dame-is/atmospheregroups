import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import { OrbitSteps } from "@/components/directions/orbit/OrbitSteps";

// Same type as Orbit: one grotesk for everything.
const sans = Host_Grotesk({ subsets: ["latin"], variable: "--orbit-sans" });

export const metadata: Metadata = {
  title: "Orbit, story · Directions",
};

export default function Page() {
  return (
    <div className={`${sans.variable}`}>
      <OrbitSteps />
    </div>
  );
}

import type { Metadata } from "next";
import { DM_Mono, Instrument_Sans } from "next/font/google";
import { Thread } from "@/components/directions/thread/Thread";

// Thread's type: Instrument Sans for the conversation, set large, with its
// width axis for the pull-quote lines; DM Mono for times and system lines.
const sans = Instrument_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--th-sans" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--th-mono" });

export const metadata: Metadata = {
  title: "Thread · Directions",
};

export default function Page() {
  return (
    <div className={`${sans.variable} ${mono.variable}`}>
      <Thread />
    </div>
  );
}

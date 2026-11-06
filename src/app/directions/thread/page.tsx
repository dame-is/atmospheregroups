import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import { Thread } from "@/components/directions/thread/Thread";

// Thread's type: Instrument Sans for everything, set large for the
// conversation, with its width axis for the pull-quote lines.
const sans = Instrument_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--th-sans" });

export const metadata: Metadata = {
  title: "Thread · Directions",
};

export default function Page() {
  return (
    <div className={sans.variable}>
      <Thread />
    </div>
  );
}

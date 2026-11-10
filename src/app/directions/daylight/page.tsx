import type { Metadata } from "next";
import { Daylight } from "@/components/directions/daylight/Daylight";

export const metadata: Metadata = {
  title: { absolute: "Daylight · Directions" },
};

export default function Page() {
  return <Daylight />;
}

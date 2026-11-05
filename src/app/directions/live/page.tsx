import type { Metadata } from "next";
import { LiveGroup } from "@/components/directions/live/LiveGroup";

export const metadata: Metadata = {
  title: "Live group · Directions",
};

export default function Page() {
  return <LiveGroup />;
}

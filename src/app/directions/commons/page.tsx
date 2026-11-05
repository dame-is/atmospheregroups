import type { Metadata } from "next";
import { Commons } from "@/components/directions/commons/Commons";

export const metadata: Metadata = {
  title: { absolute: "Commons · Directions" },
};

export default function Page() {
  return <Commons />;
}

import type { Metadata } from "next";
import { DirectionsBar } from "@/components/directions/DirectionsBar";
import { DirectionsIndex } from "@/components/directions/DirectionsIndex";

// The home page, for now: the landing page directions, the same list as
// /directions/, until one is picked and becomes the landing page here. It
// sits outside the site's header and footer, like the directions do. The
// first pass at a landing page is at /first-pass/.
//
// The root layout's title template only reaches pages below it, so the
// title is written out in full here.
export const metadata: Metadata = {
  title: { absolute: "Design directions · Open Social" },
  robots: { index: false, follow: false },
};

export default function Home() {
  return (
    <>
      <DirectionsIndex />
      <DirectionsBar />
    </>
  );
}

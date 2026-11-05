import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DirectionsBar } from "@/components/directions/DirectionsBar";

export const metadata: Metadata = {
  title: "Design directions",
  robots: { index: false, follow: false },
};

// Explorations for the landing page. Each page brings its own look; the
// site's header and footer stay out of the way.
export default function DirectionsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <DirectionsBar />
    </>
  );
}

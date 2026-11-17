import type { Metadata } from "next";
import {
  Closing,
  Doors,
  Hero,
  HowItWorks,
  Indoors,
  Outdoors,
  ProjectsPreview,
  Standard,
} from "@/components/landing/Sections";

// The first pass at a landing page, from before the design directions. It was
// the home page until the directions; Liftoff is the home page now
// (src/app/page.tsx). Kept for reference, with its own header and footer
// (layout.tsx).
export const metadata: Metadata = {
  title: { absolute: "Atmospheric Groups: a home for your group on the atmosphere" },
};

export default function FirstPass() {
  return (
    <>
      <Hero />
      <Indoors />
      <Outdoors />
      <HowItWorks />
      <Doors />
      <ProjectsPreview />
      <Standard />
      <Closing />
    </>
  );
}

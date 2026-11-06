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
// the home page; until a direction is picked, the home page lists the
// directions instead (src/app/page.tsx).
export const metadata: Metadata = {
  title: { absolute: "Open Social: a home for your group on the atmosphere" },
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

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

export const metadata: Metadata = {
  title: { absolute: "Open Social: a home for your group on the atmosphere" },
};

export default function Home() {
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

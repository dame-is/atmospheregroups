import { AudienceRoute, audienceMetadata } from "@/components/audience/route";

export const metadata = audienceMetadata("organizers");

export default function Page() {
  return <AudienceRoute slug="organizers" />;
}

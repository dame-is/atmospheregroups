import { AudienceRoute, audienceMetadata } from "@/components/audience/route";

export const metadata = audienceMetadata("community-organizers");

export default function Page() {
  return <AudienceRoute slug="community-organizers" />;
}

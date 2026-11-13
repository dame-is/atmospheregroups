import { AudienceRoute, audienceMetadata } from "@/components/audience/route";

export const metadata = audienceMetadata("app-makers");

export default function Page() {
  return <AudienceRoute slug="app-makers" />;
}

import { AudienceRoute, audienceMetadata } from "@/components/audience/route";

export const metadata = audienceMetadata("friends");

export default function Page() {
  return <AudienceRoute slug="friends" />;
}

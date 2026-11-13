import { AudienceRoute, audienceMetadata } from "@/components/audience/route";

export const metadata = audienceMetadata("friends-and-family");

export default function Page() {
  return <AudienceRoute slug="friends-and-family" />;
}

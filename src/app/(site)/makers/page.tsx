import { AudienceRoute, audienceMetadata } from "@/components/audience/route";

export const metadata = audienceMetadata("makers");

export default function Page() {
  return <AudienceRoute slug="makers" />;
}

import { DESCRIPTION, WAYS } from "@/components/landing/copy";
import { Liftoff } from "@/components/landing/Liftoff";
import { Foot } from "@/components/site/Foot";
import { pageMeta } from "@/lib/meta";
import { draftNames } from "@/lib/proposal";
import { site } from "@/lib/site";

// No title, so the root layout's default applies. Link previews use the name alone, since the
// share picture says the rest.
export const metadata = pageMeta({
  shareTitle: site.name,
  description: DESCRIPTION,
  path: "/",
});

// The landing page. It sits outside the (site) layout with its own head, and gets the shared Foot
// from here so the foot stays a server component. The spec's lexicons for Ways (Get started) are
// read here at build time, from the spec's files.
export default async function Home() {
  return <Liftoff foot={<Foot />} lexicons={await draftNames(WAYS.lexicons.kinds)} />;
}

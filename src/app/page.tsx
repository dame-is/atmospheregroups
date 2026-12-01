import { DESCRIPTION, WAYS } from "@/components/landing/copy";
import { Liftoff } from "@/components/landing/Liftoff";
import { Foot } from "@/components/site/Foot";
import { buildPrompt } from "@/content/build";
import { pageMeta } from "@/lib/meta";
import { draftNames } from "@/lib/proposal";
import { site } from "@/lib/site";

// No title of its own, so the root layout's default is its title: the site's
// name and the line under it in the foot. A shared link calls it by the name
// alone, since its picture says the rest. The description is the opening's
// first line and the sentence under it (DESCRIPTION in its copy.ts).
export const metadata = pageMeta({
  shareTitle: site.name,
  description: DESCRIPTION,
  path: "/",
});

// The landing page: Liftoff, the design picked from several explorations for
// it (src/components/landing/). It sits outside the site's layout and brings
// its own head, and ends on the same foot as the site's other pages, made
// here so it stays a server component.
//
// The spec's lexicons for Get started are read here, at build time, since
// they come from the spec's files, and so is Start building's prompt, which
// Get started's card copies, since it's made from them and the site's address.
export default async function Home() {
  return (
    <Liftoff
      foot={<Foot />}
      lexicons={await draftNames(WAYS.lexicons.kinds)}
      prompt={buildPrompt()}
    />
  );
}

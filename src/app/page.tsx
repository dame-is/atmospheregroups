import { WAYS } from "@/components/directions/liftoff/copy";
import { Liftoff } from "@/components/directions/liftoff/Liftoff";
import { Foot } from "@/components/site/Foot";
import { agentPrompt } from "@/content/prompts";
import { draftNames } from "@/lib/proposal";

// The landing page: Liftoff, the direction picked from the explorations. It
// sits outside the site's layout and brings its own head, and ends on the
// same foot as the site's other pages, made here so it stays a server
// component. The other directions, and the list of them, are kept at
// /directions/ for reference.
//
// No title of its own, so the root layout's default, the site's name, is the
// title, and it's indexed when the rest of the site is.
//
// The spec's lexicons for Get started are read here, at build time, since
// they come from the spec's files.
export default async function Home() {
  return (
    <Liftoff
      prompt={agentPrompt("start").text}
      foot={<Foot />}
      lexicons={await draftNames(WAYS.lexicons.kinds)}
    />
  );
}

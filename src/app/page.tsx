import { Liftoff } from "@/components/directions/liftoff/Liftoff";
import { agentPrompt } from "@/content/prompts";

// The landing page: Liftoff, the direction picked from the explorations. It
// sits outside the site's header and footer and brings its own. The other
// directions, and the list of them, are kept at /directions/ for reference.
//
// No title of its own, so the root layout's default, the site's name, is the
// title, and it's indexed when the rest of the site is.
export default function Home() {
  return <Liftoff prompt={agentPrompt("start").text} />;
}

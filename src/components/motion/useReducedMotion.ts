import { useSyncExternalStore } from "react";
import { prefersReducedMotion, subscribeMotion } from "@/lib/motion";

// Whether to keep things still (src/lib/motion.ts), for a part that sets
// itself up by it: put it in the effect's dependencies, and the effect runs
// again when the reader changes the switch or their browser's setting. Null
// on the server and in the first paint, until the page knows, so an effect
// can wait for it rather than set up twice.
export function useReducedMotion(): boolean | null {
  return useSyncExternalStore(subscribeMotion, prefersReducedMotion, () => null);
}

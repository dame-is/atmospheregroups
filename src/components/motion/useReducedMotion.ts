import { useSyncExternalStore } from "react";
import { prefersReducedMotion, subscribeMotion } from "@/lib/motion";

// Whether to reduce motion, for an effect that sets up by it: list it in the dependencies and the
// effect re-runs when the browser setting changes. Null on the server and in the first paint, so
// an effect can wait for it instead of setting up twice.
export function useReducedMotion(): boolean | null {
  return useSyncExternalStore(subscribeMotion, prefersReducedMotion, () => null);
}

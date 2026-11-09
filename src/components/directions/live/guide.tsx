"use client";

// The guide: one short line that says what's happening and what to try next,
// one step at a time. Each step moves on when something real changes (a
// world opened, a person invited, the group moved), never on a timer. Once
// the tour is done it goes quiet. Inside FriendCorp there's nothing to say
// that the way out doesn't already. The step's target carries data-cue so
// it can glow. Draft copy for Dame to rewrite.

import { createContext, useContext } from "react";
import { hostOf, type State, type WorldId } from "./store";

export type Cue = "murmur" | "daybreak" | "open" | "invite" | "badge";

export interface Step {
  // Where this is in the tour, so a new step reads as new.
  n: number;
  text: string;
  cue: Cue | null;
}

// What the visitor has looked at so far, in the order the tour asks.
export interface Seen {
  list: boolean;
  open: boolean;
}

export function stepFor(s: State, cur: WorldId, seen: Seen): Step | null {
  if (s.walled) return null;
  // The newest person you invited.
  const fresh = s.people.find((p) => p.fresh);
  if (!fresh) {
    if (cur === "dogear")
      return { n: 3, text: "The club, in a books app. Now open the chat.", cue: "murmur" };
    if (cur !== "murmur") return { n: 3, text: "Open the chat and invite someone.", cue: "murmur" };
    if (s.left.murmur) return { n: 3, text: "Rejoin Murmur, then invite someone.", cue: null };
    return { n: 3, text: "Invite someone.", cue: "invite" };
  }
  const first = fresh.name.split(" ")[0];
  if (!seen.list) {
    return {
      n: 4,
      text: `Now open the event. ${first} is already on the guest list.`,
      cue: "daybreak",
    };
  }
  if (s.move.phase === "moving") {
    return { n: 5, text: `Moving the group to ${hostOf(s.move.to).name}.`, cue: null };
  }
  if (!s.moves) {
    // The move is in the group's own account, behind its name.
    return { n: 5, text: "Click the group's name to move it to another host.", cue: "badge" };
  }
  if (!seen.open) {
    return { n: 6, text: "Every app still has everyone. Open the last one.", cue: "open" };
  }
  if (cur === "open")
    return { n: 6, text: "Every app still has everyone. Pick a way in.", cue: null };
  return null;
}

const CueCtx = createContext<Cue | null>(null);

export const CueProvider = CueCtx.Provider;

// True when this element is what the guide is pointing at.
export function useCue(cue: Cue) {
  return useContext(CueCtx) === cue;
}

export function useCurrentCue() {
  return useContext(CueCtx);
}

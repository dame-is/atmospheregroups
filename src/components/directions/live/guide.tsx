"use client";

// The guide: one short line that says what's happening and what to try next,
// one step at a time. Each step moves on when something real changes (a
// world opened, a person invited, the group moved), never on a timer. Once
// the tour is done it goes quiet. The step's target carries data-cue so it
// can glow. Draft copy for Dame to rewrite.

import { createContext, useContext } from "react";
import { hostOf, type State, type WorldId } from "./store";

export type Cue = "outside" | "murmur" | "daybreak" | "open" | "invite" | "move" | "badge";

export interface Step {
  // Which of the STEPS this is; 0 for a line that isn't one.
  n: number;
  text: string;
  cue: Cue | null;
}

// What the visitor has looked at so far, in the order the tour asks.
export interface Seen {
  chat: boolean;
  list: boolean;
  open: boolean;
}

export const STEPS = 6;

export function stepFor(s: State, cur: WorldId, seen: Seen): Step | null {
  if (s.walled) {
    // Coming back in to compare isn't a step, so it has no number.
    return s.outside
      ? {
          n: 0,
          text: "Back inside FriendCorp, to compare. Take the group outside again.",
          cue: "outside",
        }
      : { n: 1, text: "Your group lives in FriendCorp's app. Take it outside.", cue: "outside" };
  }
  if (!seen.chat) {
    return {
      n: 2,
      text: cur === "porch" ? "This is the group's own site. Open the chat." : "Open the chat.",
      cue: "murmur",
    };
  }
  // The newest person you invited.
  const fresh = s.people.find((p) => p.fresh);
  if (!fresh) {
    if (cur !== "murmur") return { n: 3, text: "Open the chat and invite someone.", cue: "murmur" };
    if (s.left.murmur) return { n: 3, text: "Rejoin Murmur, then invite someone.", cue: null };
    return { n: 3, text: "Invite someone.", cue: "invite" };
  }
  const first = fresh.name.split(" ")[0];
  if (!seen.list) {
    return {
      n: 4,
      text: `Now open the calendar. ${first} is already on the list.`,
      cue: "daybreak",
    };
  }
  if (s.move.phase === "moving") {
    return { n: 5, text: `Moving the group to ${hostOf(s.move.to).name}.`, cue: null };
  }
  if (!s.moves) {
    // On the group's site the move is right there; anywhere else it's in the
    // group's own account, behind its name.
    const here = cur === "porch" && !s.left.porch;
    return {
      n: 5,
      text: here
        ? "Move the group to another host."
        : "Click the group's name to move it to another host.",
      cue: here ? "move" : "badge",
    };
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

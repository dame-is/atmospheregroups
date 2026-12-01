// The made-up groups the site uses as examples. All names here are fictional.

import type { IconName } from "@/components/Icon";

export interface ExampleGroup {
  name: string;
  detail: string;
  icon: IconName;
  people: { initial: string; color: string }[];
}

// The book club is the group the landing page follows. To rename it, change
// it here and wherever the landing page spells it out (search for the name in
// src/components/landing/), and redraw its picture in Looks.tsx there.
export const BOOK_CLUB: ExampleGroup = {
  name: "Overdue Book Club",
  detail: "214 members",
  icon: "book",
  people: [
    { initial: "M", color: "#ff7a59" },
    { initial: "N", color: "#ffc94a" },
    { initial: "P", color: "#62c067" },
    { initial: "J", color: "#7aa8ff" },
    { initial: "A", color: "#c38bff" },
  ],
};

export const COFFEE_SHOP: ExampleGroup = {
  name: "Matchbox Coffee Shop",
  detail: "312 regulars",
  icon: "cup",
  people: [
    { initial: "D", color: "#3ccf9a" },
    { initial: "L", color: "#ffb15c" },
    { initial: "R", color: "#5fb2ff" },
    { initial: "T", color: "#ff8fb1" },
  ],
};

export const RUN_CLUB: ExampleGroup = {
  name: "Austin Run Club",
  detail: "38 runners",
  icon: "run",
  people: [
    { initial: "K", color: "#ffd04a" },
    { initial: "E", color: "#ff6f61" },
    { initial: "N", color: "#6ad1ff" },
    { initial: "O", color: "#8be07a" },
    { initial: "B", color: "#b49cff" },
  ],
};

export const GAME_NIGHT: ExampleGroup = {
  name: "Sam's Game Night",
  detail: "11 friends",
  icon: "people",
  people: [
    { initial: "S", color: "#ff9f43" },
    { initial: "D", color: "#54a0ff" },
    { initial: "C", color: "#1dd1a1" },
    { initial: "R", color: "#ff6b81" },
  ],
};

// A potter's channel and the fans around it: the biggest group in "Surf the
// web, together." on the landing page (Surf.tsx), too big for any one app's
// window. Made up, like the rest, and not yet checked against real channels.
export const KILN_HOUR: ExampleGroup = {
  name: "Kiln Hour",
  detail: "24,000 fans",
  icon: "people",
  people: [
    { initial: "I", color: "#ff8fb1" },
    { initial: "T", color: "#ffc94a" },
    { initial: "B", color: "#7aa8ff" },
    { initial: "O", color: "#62c067" },
  ],
};

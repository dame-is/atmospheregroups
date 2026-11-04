// The made-up groups the site uses as examples. Riverside Book Club comes
// from the atmosphere.online tour. All names here are fictional.

import type { IconName } from "@/components/Icon";

export interface ExampleGroup {
  name: string;
  detail: string;
  icon: IconName;
  people: { initial: string; color: string }[];
}

export const BOOK_CLUB: ExampleGroup = {
  name: "Riverside Book Club",
  detail: "214 members",
  icon: "book",
  people: [
    { initial: "M", color: "#ff7a59" },
    { initial: "S", color: "#ffc94a" },
    { initial: "P", color: "#62c067" },
    { initial: "J", color: "#7aa8ff" },
    { initial: "A", color: "#c38bff" },
  ],
};

export const RESCUE: ExampleGroup = {
  name: "Harbor Wildlife Rescue",
  detail: "52 volunteers",
  icon: "paw",
  people: [
    { initial: "D", color: "#3ccf9a" },
    { initial: "L", color: "#ffb15c" },
    { initial: "R", color: "#5fb2ff" },
    { initial: "T", color: "#ff8fb1" },
  ],
};

export const RUN_CLUB: ExampleGroup = {
  name: "Dawn Patrol Run Club",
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

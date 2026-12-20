// The curated directory, which the team (later the stewards) decides. Only confirmed projects
// belong in it; mark one `draft` if it's here before it's confirmed, and the page says so. Each
// lexicon's page lists the projects whose `uses` name it.

import { GET_STARTED } from "@/lib/nav";
import { site } from "@/lib/site";
import { BOOK_CLUB, COFFEE_SHOP, type ExampleGroup, GAME_NIGHT, RUN_CLUB } from "./groups";

/** How a project uses a schema. Shown beside its name on the schema's page. */
export type Use = "reads" | "writes" | "calls" | "serves";

export interface Project {
  name: string;
  url: string;
  kind: "App" | "Group host" | "Experiment";
  summary: string;
  draft?: boolean;
  /** Shown on the landing page, in this order. */
  landing?: boolean;
  /**
   * The picture of it: `image`, a screenshot or the project's own picture in public/ by its path
   * (like "/projects/grain.webp"), or else a drawn window with the host in its bar and `group`
   * inside (projects/Screen.tsx).
   */
  screen: {
    image?: { src: string; alt: string; width: number; height: number };
    sketch: "photos" | "host" | "desktop";
    group: ExampleGroup;
  };
  /**
   * The schemas it uses, by the name they're published under (fyi.opensocial.*, the name a real app
   * calls), with a line on what it does with each. Only what's written down somewhere public: the
   * docs, or the project itself.
   */
  uses?: { nsid: string; how: Use; note: string }[];
}

export const PROJECTS: Project[] = [
  {
    name: "Grain",
    url: "https://grain.social",
    kind: "App",
    summary: `Photo sharing on the Atmosphere, with ${site.name}.`,
    landing: true,
    screen: {
      // Grain's own picture, so the alt text quotes its words as drawn, whatever the site's name.
      image: {
        src: "/projects/grain.webp",
        alt: 'Grain\'s picture for groups: a row of people holding cameras up, drawn in blue, black and white, with one in orange. Under it, Grain\'s name with "Groups are here. Built on Atmosphere Groups, an open spec.", then three numbered steps: "Start a group.", "Invite your people." and "Share galleries."',
        width: 1600,
        height: 900,
      },
      sketch: "photos",
      group: BOOK_CLUB,
    },
    // From Adding groups to an existing app (/docs/build/existing-app/), which uses Grain as its
    // example.
    uses: [
      {
        nsid: "fyi.opensocial.declaration",
        how: "reads",
        note: "Indexes declarations from the firehose to tell which accounts are groups.",
      },
      {
        nsid: "fyi.opensocial.members",
        how: "writes",
        note: "Finds a person's groups by listing their members spaces, and writes their acceptance into one.",
      },
      {
        nsid: "fyi.opensocial.acceptance",
        how: "writes",
        note: "Writes a member's acceptance once they're admitted, and deletes it when they leave.",
      },
      {
        nsid: "fyi.opensocial.requestJoin",
        how: "calls",
        note: "Asks to join a group from inside the app.",
      },
      {
        nsid: "fyi.opensocial.leaveGroup",
        how: "calls",
        note: "Leaves a group, after deleting the member's acceptance.",
      },
      {
        nsid: "fyi.opensocial.listGroups",
        how: "calls",
        note: "Falls back to it for a group's profile, and keeps it for ten minutes.",
      },
      {
        nsid: "fyi.opensocial.provisionGroup",
        how: "calls",
        note: "Starts a group for someone without sending them to sign in again.",
      },
    ],
  },
  {
    name: "redthat",
    url: "https://redth.at",
    kind: "App",
    summary: "Forums for your groups to post, comment, vote and share articles.",
    screen: { sketch: "desktop", group: RUN_CLUB },
  },
  {
    name: "Zeens",
    url: "https://zeens.app",
    kind: "App",
    summary: "Photography groups with discussions, photos and events.",
    landing: true,
    screen: {
      // Cropped above the members' photos on the home page, which aren't Zeens' to lend.
      image: {
        src: "/projects/zeens.webp",
        alt: 'Zeens\' home page: a side menu with Home, Search, Groups, Events and Feeds, and the heading "Photography, undiluted." over "Share your photos, curate your work and connect with people who love the craft."',
        width: 946,
        height: 532,
      },
      sketch: "photos",
      group: RUN_CLUB,
    },
  },
  {
    name: "cusee.me",
    url: "https://cusee.me",
    kind: "App",
    summary: "Grayscale video calls and chat for your groups, like it's 1995.",
    landing: true,
    screen: {
      // Its demo room, whose members are made up, rather than anyone's real call.
      image: {
        src: "/projects/cusee-me.webp",
        alt: "cusee.me's demo room, drawn like a 1995 Macintosh: three grayscale video windows, an audio panel and a talk window with two messages.",
        width: 960,
        height: 540,
      },
      sketch: "desktop",
      group: GAME_NIGHT,
    },
  },
  {
    name: "Waystation",
    url: "https://waystation.cruftmanor.com",
    kind: "App",
    summary: "Chat rooms for your groups, in public and private spaces.",
    screen: { sketch: "desktop", group: COFFEE_SHOP },
  },
  {
    name: "Afterm.at",
    url: "https://afterm.at",
    kind: "App",
    summary: "Split shared costs with your groups and see who owes what.",
    screen: { sketch: "desktop", group: BOOK_CLUB },
  },
];

/** How many places the landing page has for projects. */
export const LANDING_PLACES = 3;

/**
 * An empty place that asks the next project in: on the landing page after the projects marked
 * `landing`, in this order, as many as fill LANDING_PLACES, and all of them at the end of the
 * directory. `to` names where it goes, shown where a project's row has its address.
 */
export interface Opening {
  name: string;
  meta: string;
  href: string;
  to: string;
}

export const OPENINGS: Opening[] = [
  {
    name: "Your app here",
    meta: "Add groups to the app you already have",
    href: `/#${GET_STARTED.id}`,
    to: GET_STARTED.label,
  },
  {
    name: "Your project here",
    meta: "Start something new with groups",
    href: `/#${GET_STARTED.id}`,
    to: GET_STARTED.label,
  },
];

/** The landing page's places: the projects marked `landing`, then openings. */
export function landingPlaces() {
  const shown = PROJECTS.filter((p) => p.landing).slice(0, LANDING_PLACES);
  const open = OPENINGS.slice(0, Math.max(0, LANDING_PLACES - shown.length));
  return { shown, open };
}

/** The projects that use a schema, by its published NSID, each with how. */
export function projectsUsing(nsid: string) {
  return PROJECTS.flatMap((project) =>
    (project.uses ?? []).filter((u) => u.nsid === nsid).map((u) => ({ project, ...u })),
  );
}

/** The host's name without its scheme, like grain.social. */
export function hostOf(project: Project): string {
  return new URL(project.url).host;
}

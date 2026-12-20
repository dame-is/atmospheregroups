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
    screen: {
      // Its logo over its circles page, which shows its groups rather than anyone's posts, on the
      // white and yellow of its own share picture.
      image: {
        src: "/projects/redthat.webp",
        alt: 'redthat\'s name in hand-drawn letters, each a different color, over its circles page, under the heading "Find your people": circles such as Building the Atmosphere, redthat chatter, Zines and Cats, each with its picture and a line about it.',
        width: 1600,
        height: 900,
      },
      sketch: "desktop",
      group: RUN_CLUB,
    },
  },
  {
    name: "Zeens",
    url: "https://zeens.app",
    kind: "App",
    summary: "Photography groups with discussions, photos and events.",
    screen: {
      // Its logo over its home page, cropped above the members' photos, which aren't Zeens' to lend.
      image: {
        src: "/projects/zeens.webp",
        alt: 'Zeens\' logo, two tilted black cards beside its name, over its home page: a side menu with Home, Search, Groups and Events, and the heading "Photography, undiluted." over "Share your photos, curate your work and connect with people who love the craft."',
        width: 1600,
        height: 900,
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
    screen: {
      // Its logo, the armchair and its name as its own share picture draws them, over its sign-in
      // page, since a chat room would show other people's messages. The alt text quotes its words as
      // drawn, whatever the site's name.
      image: {
        src: "/projects/waystation.webp",
        alt: 'Waystation\'s logo, a brown armchair over its name, above its sign-in page: a box that asks for your handle, with three choices to check, "I want to host spaces (create spaces and manage members)", "I want to open Atmosphere Groups" and "I want to join or leave Atmosphere Groups".',
        width: 1600,
        height: 900,
      },
      sketch: "desktop",
      group: COFFEE_SHOP,
    },
  },
  {
    name: "Afterm.at",
    url: "https://afterm.at",
    kind: "App",
    summary: "Split shared costs with your groups and see who owes what.",
    screen: {
      // Its logo on the pink of its own share picture, over its home page.
      image: {
        src: "/projects/afterm-at.webp",
        alt: 'Afterm.at\'s name in round dark letters, with ".at" in pink, over its home page: the heading "A simple way to share expenses with your group" beside a box to sign in with your handle.',
        width: 1600,
        height: 900,
      },
      sketch: "desktop",
      group: BOOK_CLUB,
    },
  },
];

/** How many places the landing page has for projects. */
export const LANDING_PLACES = 3;

/** The projects the landing page picks from: every confirmed one. */
export const LANDING_POOL = PROJECTS.filter((p) => !p.draft);

/**
 * An empty place that asks the next project in: on the landing page after its projects, in this
 * order, as many as fill LANDING_PLACES, and all of them at the end of the directory. `to` names
 * where it goes, shown where a project's row has its address.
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

/**
 * The landing page's places: its projects, then openings to fill the row. Without `shown`, the
 * first of the pool in the directory's order, which the static HTML has before a pick is made.
 */
export function landingPlaces(shown: Project[] = LANDING_POOL.slice(0, LANDING_PLACES)) {
  const open = OPENINGS.slice(0, Math.max(0, LANDING_PLACES - shown.length));
  return { shown, open };
}

/** LANDING_PLACES projects from the pool at random, in random order (a Fisher-Yates shuffle). */
export function pickLanding(random: () => number = Math.random): Project[] {
  const pool = [...LANDING_POOL];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, LANDING_PLACES);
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

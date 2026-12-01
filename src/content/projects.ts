// The curated directory. The team, and later the stewards, decide what goes
// here. Only confirmed projects belong in it; so far that's Grain. Mark one
// `draft` if it's here before it's confirmed, and the page says so.
//
// Besides the directory, the landing page shows the ones marked `landing`,
// then fills the row of three with OPENINGS, places that ask the next project
// in. The directory ends with the openings too, all of them, after its
// projects. The foot lists the projects by name, and each lexicon's page lists
// the projects whose `uses` name it.

import { GET_STARTED } from "@/lib/nav";
import { site } from "@/lib/site";
import { BOOK_CLUB, type ExampleGroup } from "./groups";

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
   * The picture of it. Until the team adds a screenshot (a file in public/,
   * named by its path from there, like "/projects/grain.png"), it's drawn: a
   * window with the host in its bar and one of the made-up groups inside
   * (src/components/projects/Screen.tsx).
   */
  screen: {
    image?: { src: string; alt: string; width: number; height: number };
    sketch: "photos" | "host" | "desktop";
    group: ExampleGroup;
  };
  /**
   * The schemas it uses, by the name they're published under (fyi.opensocial.*,
   * the name a real app calls), with what it does with each, in a line. Only
   * what's written down somewhere public: the docs, or the project itself.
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
    screen: { sketch: "photos", group: BOOK_CLUB },
    // From Adding groups to an existing app (/docs/build/existing-app/),
    // which uses Grain as its example.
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
];

/** How many places the landing page has for projects. */
export const LANDING_PLACES = 3;

/**
 * The empty places on the landing page, after the projects marked `landing`,
 * in this order, as many as it takes to fill LANDING_PLACES, and at the end of
 * the directory, where all of them show. Each asks the next project in. `to`
 * names where it goes, and the directory shows it beside the arrow, where a
 * project's row has its address. A draft for Dame to rewrite. "Your app here"
 * went to the docs' guide for an app that's already running until 2026-11-24;
 * with the docs off the site it goes to the landing page's Get started. "Your
 * project here" went to the forum thread until 2026-11-30, when Dame asked for
 * it to go to Get started too.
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

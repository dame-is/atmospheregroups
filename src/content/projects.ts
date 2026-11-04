// The curated directory. The team, and later the stewards, decide what goes
// here. These entries are placeholders until they do: every one is marked
// draft and the page says so.

export interface Project {
  name: string;
  url: string;
  kind: "App" | "Group host" | "Experiment";
  summary: string;
  draft?: boolean;
}

export const PROJECTS: Project[] = [
  {
    name: "Grain",
    url: "https://grain.social",
    kind: "App",
    summary: "Photo sharing on the atmosphere, with Open Social groups.",
    draft: true,
  },
  {
    name: "opensocial.fyi",
    url: "https://opensocial.fyi",
    kind: "Group host",
    summary:
      "The reference host for Open Social groups. Start a group and manage its members and roles.",
    draft: true,
  },
  {
    name: "atmosphere.online",
    url: "https://atmosphere.online",
    kind: "Experiment",
    summary:
      "A playful home for groups. Invites arrive as discs, and each group gets a desktop of apps.",
    draft: true,
  },
];

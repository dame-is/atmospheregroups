// The made-up groups the landing page draws as clouds: all of them over the
// opening, and some again side by side in "Itself" (Itself.tsx). All names
// here are fictional. They came from Orbit, one of the explorations for the
// landing page, which is no longer in the repo.

export interface GroupDef {
  name: string;
  /** The name under its cloud, where the full one is too long. */
  short: string;
  members: number;
  /** Dots drawn for it, before scaling to the screen. Not one dot per member. */
  dots: number;
}

export const GROUPS: GroupDef[] = [
  {
    name: "Overdue Book Club",
    short: "Overdue Book Club",
    members: 214,
    dots: 58,
  },
  {
    name: "Matchbox Coffee Shop",
    short: "Matchbox Coffee",
    members: 52,
    dots: 30,
  },
  {
    name: "Austin Run Club",
    short: "ATX Run Club",
    members: 38,
    dots: 24,
  },
  {
    name: "Maple Ave Tenants",
    short: "Maple St",
    members: 140,
    dots: 36,
  },
  {
    name: "Hillside Parents",
    short: "Parents Night Out",
    members: 61,
    dots: 28,
  },
  {
    name: "Tuesday Night Choir",
    short: "Choir",
    members: 45,
    dots: 26,
  },
  {
    name: "Sam's Game Night",
    short: "Game Night",
    members: 23,
    dots: 18,
  },
  {
    name: "Garage Synth Club",
    short: "Synth Meetup",
    members: 30,
    dots: 22,
  },
  {
    name: "Lake Swim Crew",
    short: "Swim Crew",
    members: 19,
    dots: 16,
  },
];

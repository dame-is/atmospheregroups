// The apps EveryApp shows on the landing page, one after another on a phone, each with Matchbox
// Coffee Shop in it. Everything in them is made up except the books in Dogear.

export type DemoAppKey = "showbill" | "pinhole" | "dogear" | "natter" | "legwork";

export interface DemoApp {
  key: DemoAppKey;
  name: string;
  /** Shown beside the phone, under the app's name. */
  kind: string;
  /** Shown under the app's name in the row of buttons below the phone. */
  short: string;
  /** What the app shows, announced to screen readers when the apps don't cycle on their own. */
  says: string;
}

// Shown small under the row of apps, so nobody takes them for real apps that support the standard.
export const DEMO_APPS_NOTE = "Apps shown are fictional and for illustration only.";

export const DEMO_APPS: DemoApp[] = [
  {
    key: "showbill",
    name: "Showbill",
    kind: "An events app",
    short: "Events",
    says: "In Showbill, an events app: open mic night on Friday at 8 pm, with 41 going and 14 signed up to play.",
  },
  {
    key: "pinhole",
    name: "Pinhole",
    kind: "A photos app",
    short: "Photos",
    says: "In Pinhole, a photos app: the latte art contest, 24 entries, with voting open until Sunday.",
  },
  {
    key: "dogear",
    name: "Dogear",
    kind: "A book tracker",
    short: "Books",
    says: "In Dogear, a book tracker: the café's pick for December, Piranesi, with 38 regulars reading it, and the books on the café's swap shelf.",
  },
  {
    key: "natter",
    name: "Natter",
    kind: "A chat app",
    short: "Chat",
    says: "In Natter, a chat app: the regulars talking about oat milk and Friday's open mic.",
  },
  {
    key: "legwork",
    name: "Legwork",
    kind: "A fitness tracker",
    short: "Fitness",
    says: "In Legwork, a fitness tracker: the café's Saturday run, 5 km from the door, and who has run the most this week.",
  },
];

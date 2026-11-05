import { Archivo, Funnel_Display, Newsreader, Space_Grotesk, Syne } from "next/font/google";

// Each app world is made by a different (made-up) company, so each gets its
// own face. The chrome that stays the same everywhere (the group's badge and
// the app switcher) uses Geist and Geist Mono from the root layout, and the
// closing world speaks in the site's own Instrument Serif.

// Porch, the group's own site: an airy display grotesk.
export const porchFont = Funnel_Display({ subsets: ["latin"], variable: "--lg-porch" });

// Murmur, the chat app: a techy, friendly grotesk.
export const murmurFont = Space_Grotesk({ subsets: ["latin"], variable: "--lg-murmur" });

// Daybreak, the calendar: Archivo's width axis gives tall condensed numerals
// and a wide wordmark from one family.
export const daybreakFont = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--lg-daybreak",
});

// Albedo, the photo app: a gallery face.
export const albedoFont = Syne({ subsets: ["latin"], variable: "--lg-albedo" });

// Dogear, the reading club: a book serif with real italics.
export const dogearFont = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--lg-dogear",
});

export const fontVars = [porchFont, murmurFont, daybreakFont, albedoFont, dogearFont]
  .map((f) => f.variable)
  .join(" ");

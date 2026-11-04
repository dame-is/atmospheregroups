import {
  Bricolage_Grotesque,
  Caveat,
  Rubik_Mono_One,
  Shrikhand,
  Special_Elite,
} from "next/font/google";

// Commons gives each printed thing its own face, the way a real notice board
// does. Bricolage is the page's own voice and the poster type; the others
// belong to one artifact each. Instrument Serif and Geist Mono come from the
// root layout.
export const sans = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--c-sans",
});

export const sticker = Shrikhand({ subsets: ["latin"], weight: "400", variable: "--c-sticker" });

export const block = Rubik_Mono_One({ subsets: ["latin"], weight: "400", variable: "--c-block" });

export const typewriter = Special_Elite({
  subsets: ["latin"],
  weight: "400",
  variable: "--c-type",
});

export const hand = Caveat({ subsets: ["latin"], variable: "--c-hand" });

export const fontVars = [sans, sticker, block, typewriter, hand].map((f) => f.variable).join(" ");

import { Bricolage_Grotesque, Caveat, Shrikhand } from "next/font/google";

// Commons speaks in one face, Bricolage: every heading, note, label and link
// on the page. The printed things on the boards share two more, the way a
// real notice board mixes a little handwriting and one loud poster face in
// with the type: Caveat for anything written by hand, Shrikhand for the
// stickers and posters that shout. The pictured apps use the device's own
// UI font, as apps do.
export const sans = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--c-sans",
});

export const sticker = Shrikhand({ subsets: ["latin"], weight: "400", variable: "--c-sticker" });

export const hand = Caveat({ subsets: ["latin"], variable: "--c-hand" });

export const fontVars = [sans, sticker, hand].map((f) => f.variable).join(" ");

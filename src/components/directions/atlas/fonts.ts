import { Archivo, DM_Mono, Newsreader } from "next/font/google";

// Newsreader for titles and water names, Archivo (with its width axis) for
// place names in spaced capitals, DM Mono for coordinates and the scale.
const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--atlas-serif",
});
const sans = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--atlas-sans" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--atlas-mono" });

export const atlasFonts = `${serif.variable} ${sans.variable} ${mono.variable}`;

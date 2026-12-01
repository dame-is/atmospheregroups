import { Roboto_Flex, Roboto_Mono } from "next/font/google";

// The site's one typeface. Roboto Flex is variable on width (25 to 151) and weight (100 to 1000),
// and the site sets its type along those axes. Optical size keeps giant settings tight and small
// ones open.
export const flex = Roboto_Flex({
  subsets: ["latin"],
  axes: ["wdth", "opsz"],
  variable: "--font-flex",
  display: "swap",
});

// Code only (the docs' examples and the lexicon reference), not numbers or notes. Not preloaded,
// so pages without code never fetch it.
export const code = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-code",
  display: "swap",
  preload: false,
});

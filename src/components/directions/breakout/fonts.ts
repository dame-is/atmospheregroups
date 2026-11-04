import { Roboto_Flex } from "next/font/google";

// Roboto Flex is variable on width (25 to 151) and weight (100 to 1000), which
// is what the whole direction animates. Optical size keeps the giant settings
// tight and the small ones open.
export const flex = Roboto_Flex({
  subsets: ["latin"],
  axes: ["wdth", "opsz"],
  variable: "--bo-flex",
  display: "swap",
});

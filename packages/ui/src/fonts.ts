import { Bricolage_Grotesque, DM_Sans, Source_Serif_4 } from "next/font/google";

// I tre caratteri di Fornace: titoli, testo, etichette.
export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});

export const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-source-serif",
  display: "swap",
});

export const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const fontVariables = `${bricolage.variable} ${sourceSerif.variable} ${dmSans.variable}`;

import type { Option } from "./types";

export interface FontOption extends Option {
  /** Variable CSS definida por next/font. */
  cssVar: string;
  fallback: string;
}

const sans = "ui-sans-serif, system-ui, sans-serif";
const serif = "ui-serif, Georgia, serif";

export const fontOptions: FontOption[] = [
  { value: "geist", label: "Geist (moderna)", cssVar: "--font-geist-sans", fallback: sans },
  { value: "inter", label: "Inter (limpia)", cssVar: "--font-inter", fallback: sans },
  { value: "montserrat", label: "Montserrat (geométrica)", cssVar: "--font-montserrat", fallback: sans },
  { value: "poppins", label: "Poppins (redondeada)", cssVar: "--font-poppins", fallback: sans },
  { value: "playfair", label: "Playfair Display (elegante)", cssVar: "--font-playfair", fallback: serif },
  { value: "cormorant", label: "Cormorant Garamond (clásica)", cssVar: "--font-cormorant", fallback: serif },
  { value: "lora", label: "Lora (editorial)", cssVar: "--font-lora", fallback: serif },
  { value: "merriweather", label: "Merriweather (lectura)", cssVar: "--font-merriweather", fallback: serif },
  { value: "dancing", label: "Dancing Script (manuscrita)", cssVar: "--font-dancing", fallback: "cursive" },
  { value: "geist-mono", label: "Geist Mono (técnica)", cssVar: "--font-geist-mono", fallback: "ui-monospace, monospace" },
];

export const fontStack = (id: string | undefined): string | undefined => {
  const f = fontOptions.find((o) => o.value === id);
  return f ? `var(${f.cssVar}), ${f.fallback}` : undefined;
};

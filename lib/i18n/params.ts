import { locales } from "./config";

/** Genera una página estática por idioma. Se reexporta desde cada página pública. */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

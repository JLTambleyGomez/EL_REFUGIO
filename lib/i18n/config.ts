export const locales = ["es", "en", "fr", "it", "de"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";

export const localeNames: Record<Locale, string> = {
  es: "Español",
  en: "English",
  fr: "Français",
  it: "Italiano",
  de: "Deutsch",
};

export const localeFlags: Record<Locale, string> = {
  es: "ES",
  en: "EN",
  fr: "FR",
  it: "IT",
  de: "DE",
};

export const ogLocales: Record<Locale, string> = {
  es: "es_CO",
  en: "en_US",
  fr: "fr_FR",
  it: "it_IT",
  de: "de_DE",
};

export const isLocale = (value: string | undefined | null): value is Locale =>
  !!value && (locales as readonly string[]).includes(value);

/** Elige el mejor idioma según la cabecera Accept-Language. */
export function detectLocale(acceptLanguage: string | null | undefined): Locale {
  if (!acceptLanguage) return defaultLocale;
  const wanted = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { code: tag.toLowerCase().split("-")[0], q: q ? parseFloat(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { code } of wanted) if (isLocale(code)) return code;
  return defaultLocale;
}

/** Antepone el idioma a una ruta interna. Las URLs externas, anclas y mailto se devuelven igual. */
export function localizeHref(locale: Locale, href: string): string {
  if (!href) return `/${locale}`;
  if (/^(https?:|mailto:|tel:|#)/i.test(href)) return href;
  const clean = href.startsWith("/") ? href : `/${href}`;
  if (locales.some((l) => clean === `/${l}` || clean.startsWith(`/${l}/`))) return clean;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

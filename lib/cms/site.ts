import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { defaultLocale, locales, ogLocales, type Locale } from "@/lib/i18n/config";
import { siteUrl } from "@/lib/seo";
import { fontStack } from "./fontOptions";
import type { Cms } from "./content";

/** Variables CSS y fondo del <body> según «Colores y tipografía globales». */
export function themeStyle(cms: Cms): CSSProperties {
  const style: Record<string, string | undefined> = {
    "--primary": cms.v("site.theme.primary"),
    "--secondary": cms.v("site.theme.secondary"),
    "--accent": cms.v("site.theme.accent"),
    "--page-bg": cms.v("site.theme.pageBg"),
    "--page-text": cms.v("site.theme.textColor"),
    "--font-heading-stack": fontStack(cms.v("site.theme.fontHeading")),
    "--font-body-stack": fontStack(cms.v("site.theme.fontBody")),
  };
  const bg = cms.v("site.theme.bodyBgImage");
  if (bg) style.backgroundImage = `url("${bg.replace(/"/g, "%22")}")`;
  return style as CSSProperties;
}

/** URL absoluta de una ruta con idioma. */
export const pageUrl = (locale: Locale, path: string) => `${siteUrl}/${locale}${path === "/" ? "" : path}`;

/** Alternativas por idioma para hreflang. x-default apunta al idioma por defecto. */
export function languageAlternates(path: string) {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[l] = pageUrl(l, path);
  languages["x-default"] = pageUrl(defaultLocale, path);
  return languages;
}

const absolute = (src: string) => (src.startsWith("http") ? src : `${siteUrl}${src.startsWith("/") ? "" : "/"}${src}`);

/** Metadatos de una página usando los campos SEO editables del panel. */
export function buildMetadata(cms: Cms, pageId: string, path: string): Metadata {
  const locale = cms.locale;
  const title = cms.t(`${pageId}.seo.metaTitle`);
  const description = cms.t(`${pageId}.seo.metaDescription`);
  const image = absolute(cms.v("site.seo.ogImage"));
  const url = pageUrl(locale, path);

  return {
    title: pageId === "home" ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      title,
      description,
      url,
      siteName: cms.t("site.brand.legalName"),
      images: [{ url: image, width: 1200, height: 630, alt: cms.t("site.brand.legalName") }],
      locale: ogLocales[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocales[l]),
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** JSON-LD del hotel con datos editables. Se serializa evitando cerrar la etiqueta <script>. */
export function hotelJsonLd(cms: Cms) {
  const phone = cms.t("site.brand.phone").replace(/[^\d+]/g, "");
  const instagram = cms.t("site.brand.instagram");
  return {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: cms.t("site.brand.legalName"),
    description: cms.t("site.seo.metaDescription"),
    url: `${siteUrl}/${cms.locale}`,
    image: absolute(cms.v("site.seo.ogImage")),
    telephone: phone,
    email: cms.t("site.brand.email"),
    priceRange: cms.t("site.seo.priceRange"),
    inLanguage: cms.locale,
    address: {
      "@type": "PostalAddress",
      streetAddress: cms.t("site.brand.streetAddress"),
      addressLocality: "Leticia",
      addressRegion: "Amazonas",
      addressCountry: "CO",
    },
    ...(instagram && { sameAs: [`https://instagram.com/${instagram}`] }),
  };
}

export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

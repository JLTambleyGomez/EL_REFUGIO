import { locales } from "@/lib/i18n/config";
import { getCms } from "@/lib/cms/content";
import NotFoundView from "./NotFoundView";

// Usar headers() aquí volvería dinámicas todas las páginas, así que el idioma se elige en el cliente
// (por la URL) a partir de los textos de todos los idiomas.
export default async function NotFound() {
  const texts = Object.fromEntries(
    await Promise.all(
      locales.map(async (locale) => {
        const cms = await getCms(locale);
        return [locale, { title: cms.t("site.labels.notFoundTitle"), text: cms.t("site.labels.notFoundText"), back: cms.t("site.labels.notFoundBack") }] as const;
      }),
    ),
  );
  return <NotFoundView texts={texts} />;
}

import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config";

export const CATALOG_TAG = "catalog";

export type Translations = Partial<Record<Exclude<Locale, "es">, { name?: string; description?: string }>>;

/** Las columnas base están en español; los demás idiomas viven en `translations`. */
export function translate<T extends { name: string; description?: string | null; translations?: unknown }>(
  item: T,
  locale: Locale,
): { name: string; description: string } {
  const base = { name: item.name, description: item.description ?? "" };
  if (locale === defaultLocale || !isLocale(locale)) return base;
  const tr = (item.translations as Translations | null | undefined)?.[locale as Exclude<Locale, "es">];
  return { name: tr?.name?.trim() || base.name, description: tr?.description?.trim() || base.description };
}

export const getPublicRooms = unstable_cache(
  async () =>
    prisma.room.findMany({
      where: { active: true },
      include: { services: { orderBy: { id: "asc" } } },
      orderBy: { capacity: "asc" },
    }),
  ["public-rooms"],
  { tags: [CATALOG_TAG], revalidate: 3600 },
);

export const minPrice = (prices: number[]) => {
  const valid = prices.filter((p) => Number.isFinite(p) && p > 0);
  return valid.length ? Math.min(...valid) : null;
};

export const formatCop = (value: number, locale: Locale) =>
  new Intl.NumberFormat(locale === "es" ? "es-CO" : locale, { maximumFractionDigits: 0 }).format(value);

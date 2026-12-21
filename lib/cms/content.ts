import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/lib/i18n/config";
import { findField, findSection } from "./registry";
import { mergeStyle, resolveItems, resolveText, format } from "./resolve";
import type { L, SectionStyle } from "./types";

export const CMS_TAG = "cms";

const loadEntries = unstable_cache(
  async (): Promise<Record<string, unknown>> => {
    const rows = await prisma.contentEntry.findMany();
    return Object.fromEntries(rows.map((r) => [r.key, r.value as unknown]));
  },
  ["cms-entries"],
  { tags: [CMS_TAG], revalidate: 3600 },
);

export interface Cms {
  locale: Locale;
  /** Texto traducido al idioma actual. */
  t(key: string, vars?: Record<string, string | number>): string;
  /** Valor sin traducción: imagen, video, enlace, color, ícono. */
  v(key: string): string;
  /** Lista editable con los textos ya resueltos al idioma actual. */
  list(key: string): Array<Record<string, string> & { id: string }>;
  /** Estilo de una sección, ej. "home.hero". */
  style(sectionKey: string): SectionStyle;
}

export function makeCms(locale: Locale, entries: Record<string, unknown>): Cms {
  const warn = (key: string) => {
    if (process.env.NODE_ENV !== "production") console.warn(`[cms] clave desconocida: ${key}`);
  };

  return {
    locale,
    t(key, vars) {
      const found = findField(key);
      if (!found) { warn(key); return ""; }
      const out = resolveText(found.field.default as L, entries[key], locale);
      return vars ? format(out, vars) : out;
    },
    v(key) {
      const found = findField(key);
      if (!found) { warn(key); return ""; }
      const stored = entries[key];
      return typeof stored === "string" ? stored : (found.field.default as string) ?? "";
    },
    list(key) {
      const found = findField(key);
      if (!found) { warn(key); return []; }
      return resolveItems(found.field, entries[key], locale);
    },
    style(sectionKey) {
      const found = findSection(sectionKey);
      return mergeStyle(found?.section.styleDefaults, entries[`${sectionKey}.$style`]);
    },
  };
}

/** Carga el contenido editable. Si la base de datos falla, el sitio usa los textos originales. */
export async function getCms(locale: Locale): Promise<Cms> {
  let entries: Record<string, unknown> = {};
  try {
    entries = await loadEntries();
  } catch (error) {
    console.error("[cms] no se pudo leer ContentEntry, se usan valores originales:", error);
  }
  return makeCms(locale, entries);
}

/** Todas las entradas crudas (para el panel). Sin caché. */
export async function getRawEntries(): Promise<Record<string, unknown>> {
  const rows = await prisma.contentEntry.findMany();
  return Object.fromEntries(rows.map((r) => [r.key, r.value as unknown]));
}

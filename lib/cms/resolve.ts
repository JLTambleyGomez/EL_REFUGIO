import { defaultLocale, locales, type Locale } from "@/lib/i18n/config";
import type { FieldDef, L, ListItem, SectionStyle } from "./types";

type Loose = Partial<Record<string, string>>;

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** Texto por idioma. Un valor guardado, aun vacío, manda; si no existe se usa el original. */
export function resolveText(def: L | undefined, stored: unknown, locale: Locale): string {
  if (isRecord(stored) && typeof stored[locale] === "string") return stored[locale] as string;
  return def?.[locale] ?? def?.[defaultLocale] ?? "";
}

/** Texto dentro de un ítem de lista: si falta el idioma se recurre al español u otro disponible. */
export function resolveItemText(value: unknown, locale: Locale): string {
  if (typeof value === "string") return value;
  if (!isRecord(value)) return "";
  const direct = value[locale];
  if (typeof direct === "string" && direct !== "") return direct;
  for (const code of [defaultLocale, "en", ...locales]) {
    const v = value[code];
    if (typeof v === "string" && v !== "") return v;
  }
  return "";
}

export function resolveItems(field: FieldDef, stored: unknown, locale: Locale): Array<Record<string, string> & { id: string }> {
  const source = Array.isArray(stored) ? (stored as ListItem[]) : (field.default as ListItem[]);
  return source.map((item, i) => {
    const out: Record<string, string> = {};
    for (const sub of field.fields ?? []) {
      const raw = item[sub.key];
      out[sub.key] = sub.localized ? resolveItemText(raw, locale) : typeof raw === "string" ? raw : "";
    }
    return { id: typeof item.id === "string" ? item.id : `i${i}`, ...out };
  });
}

/** Une el estilo inicial de la sección con el guardado. `null` guardado = quitar el valor inicial. */
export function mergeStyle(defaults: SectionStyle | undefined, stored: unknown): SectionStyle {
  const merged: Record<string, unknown> = { ...(defaults ?? {}) };
  if (isRecord(stored)) {
    for (const [k, v] of Object.entries(stored)) {
      if (v === null) delete merged[k];
      else if (v !== undefined && v !== "") merged[k] = v;
    }
  }
  return merged as SectionStyle;
}

/** Reemplaza {n}, {name}… en una cadena. */
export function format(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

export type { Loose };

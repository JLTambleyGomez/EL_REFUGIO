import type { Locale } from "@/lib/i18n/config";
import type { FieldDef, L, Option } from "./types";

/** Atajo para escribir un texto en los 5 idiomas: es, en, fr, it, de. */
export const t = (es: string, en: string, fr: string, it: string, de: string): L => ({ es, en, fr, it, de });

/** Mismo texto en todos los idiomas (nombres propios, números). */
export const same = (value: string): L => ({ es: value, en: value, fr: value, it: value, de: value });

export const text = (key: string, label: string, def: L, hint?: string): FieldDef => ({
  key, label, type: "text", localized: true, default: def, hint,
});

export const area = (key: string, label: string, def: L, hint?: string): FieldDef => ({
  key, label, type: "textarea", localized: true, default: def, hint,
});

export const image = (key: string, label: string, def: string, hint?: string): FieldDef => ({
  key, label, type: "image", default: def, hint,
});

export const video = (key: string, label: string, def: string, hint?: string): FieldDef => ({
  key, label, type: "video", default: def, hint,
});

export const color = (key: string, label: string, def: string, hint?: string): FieldDef => ({
  key, label, type: "color", default: def, hint,
});

export const url = (key: string, label: string, def: string, hint?: string): FieldDef => ({
  key, label, type: "url", default: def, hint,
});

export const icon = (key: string, label: string, def: string): FieldDef => ({
  key, label, type: "icon", default: def,
});

export const select = (key: string, label: string, options: Option[], def: string): FieldDef => ({
  key, label, type: "select", options, default: def,
});

export const font = (key: string, label: string, def: string): FieldDef => ({
  key, label, type: "select", options: [], default: def, hint: "font",
});

/** Lista editable (agregar, quitar, reordenar). Cada ítem recibe un id estable. */
export const list = (
  key: string,
  label: string,
  itemTitle: string,
  fields: FieldDef[],
  def: Array<Record<string, unknown>>,
  itemLabel = "ítem",
): FieldDef => ({
  key, label, type: "list", fields, itemTitle, itemLabel,
  default: def.map((item, i) => ({ id: `d${i + 1}`, ...item })),
});

export const seoFields = (title: L, description: L): FieldDef[] => [
  text("metaTitle", "Título para buscadores (SEO)", title, "Aparece en la pestaña del navegador y en Google. Ideal: menos de 60 caracteres."),
  area("metaDescription", "Descripción para buscadores (SEO)", description, "Ideal: entre 120 y 160 caracteres."),
];

export type { Locale };

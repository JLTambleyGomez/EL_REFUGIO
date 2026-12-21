import { locales } from "@/lib/i18n/config";
import { findField, findSection } from "./registry";
import type { FieldDef, SectionStyle } from "./types";

const MAX_TEXT = 6000;
const MAX_ITEMS = 60;

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** Enlaces permitidos: rutas internas, http(s), mailto, tel y anclas. Bloquea javascript: y data:. */
export const isSafeUrl = (v: string) => v === "" || /^(\/(?!\/)|https?:\/\/|mailto:|tel:|#)/i.test(v);
const isMediaUrl = (v: string) => v === "" || /^(\/(?!\/)|https:\/\/)/i.test(v);
const isColor = (v: string) => v === "" || /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v);

const clip = (v: unknown) => (typeof v === "string" ? v.slice(0, MAX_TEXT) : "");

function localizedText(value: unknown): Record<string, string> | null {
  if (!isRecord(value)) return null;
  const out: Record<string, string> = {};
  for (const code of locales) if (typeof value[code] === "string") out[code] = clip(value[code]);
  return out;
}

function validateScalar(field: FieldDef, value: unknown): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim().slice(0, 2000);
  switch (field.type) {
    case "url": return isSafeUrl(v) ? v : null;
    case "image":
    case "video": return isMediaUrl(v) ? v : null;
    case "color": return isColor(v) ? v : null;
    case "select":
      if (field.hint === "font") return v;
      return field.options?.some((o) => o.value === v) ? v : null;
    default: return v;
  }
}

/** Devuelve el valor limpio o undefined si es inválido. */
export function validateFieldValue(field: FieldDef, value: unknown): unknown {
  if (field.type === "text" || field.type === "textarea") {
    return field.localized ? (localizedText(value) ?? undefined) : clip(value);
  }
  if (field.type === "list") {
    if (!Array.isArray(value) || value.length > MAX_ITEMS) return undefined;
    const items: Array<Record<string, unknown>> = [];
    for (const raw of value) {
      if (!isRecord(raw)) return undefined;
      const item: Record<string, unknown> = {
        id: typeof raw.id === "string" ? raw.id.slice(0, 40) : `n${Math.random().toString(36).slice(2, 9)}`,
      };
      for (const sub of field.fields ?? []) {
        const clean = validateFieldValue(sub, raw[sub.key]);
        item[sub.key] = clean === undefined ? (sub.localized ? {} : "") : clean;
      }
      items.push(item);
    }
    return items;
  }
  return validateScalar(field, value) ?? undefined;
}

const styleKeys: Array<keyof SectionStyle> = [
  "bgColor", "bgImage", "bgVideo", "overlayColor", "overlayOpacity",
  "textColor", "accentColor", "fontHeading", "fontBody", "paddingY", "hidden",
];

export function validateStyle(value: unknown): SectionStyle | undefined {
  if (!isRecord(value)) return undefined;
  const out: Record<string, unknown> = {};
  for (const key of styleKeys) {
    const v = value[key];
    if (v === undefined) continue;
    if (v === null) { out[key] = null; continue; }
    switch (key) {
      case "bgColor": case "overlayColor": case "textColor": case "accentColor":
        if (typeof v === "string" && isColor(v)) out[key] = v;
        break;
      case "bgImage": case "bgVideo":
        if (typeof v === "string" && isMediaUrl(v)) out[key] = v;
        break;
      case "overlayOpacity":
        if (typeof v === "number" && v >= 0 && v <= 100) out[key] = Math.round(v);
        break;
      case "fontHeading": case "fontBody":
        if (typeof v === "string" && v.length < 40) out[key] = v;
        break;
      case "paddingY":
        if (v === "none" || v === "sm" || v === "md" || v === "lg" || v === "xl") out[key] = v;
        break;
      case "hidden":
        if (typeof v === "boolean") out[key] = v;
        break;
    }
  }
  return out as SectionStyle;
}

/** Valida una entrada completa del panel por su clave. */
export function validateEntry(key: string, value: unknown): { ok: true; value: unknown } | { ok: false; error: string } {
  if (key.endsWith(".$style")) {
    const section = findSection(key.slice(0, -".$style".length));
    if (!section?.section.styled) return { ok: false, error: `Sección sin estilos: ${key}` };
    const clean = validateStyle(value);
    return clean ? { ok: true, value: clean } : { ok: false, error: `Estilo inválido: ${key}` };
  }
  const found = findField(key);
  if (!found) return { ok: false, error: `Campo desconocido: ${key}` };
  const clean = validateFieldValue(found.field, value);
  return clean === undefined ? { ok: false, error: `Valor inválido: ${key}` } : { ok: true, value: clean };
}

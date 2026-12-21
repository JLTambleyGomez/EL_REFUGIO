import { revalidatePath, revalidateTag } from "next/cache";
import { CMS_TAG } from "@/lib/cms/content";
import { CATALOG_TAG } from "@/lib/catalog";
import { isCloudinaryUrl } from "@/lib/cloudinary/cloudinaryService";
import { isSafeUrl } from "@/lib/cms/validate";
import { locales } from "@/lib/i18n/config";

/** Invalida el contenido y las páginas públicas para que el cambio se vea de inmediato. */
export function revalidateSite(tags: Array<typeof CMS_TAG | typeof CATALOG_TAG> = [CMS_TAG, CATALOG_TAG]) {
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  revalidatePath("/[locale]", "layout");
  revalidatePath("/sitemap.xml");
}

export const toInt = (v: unknown, fallback: number) => {
  const n = typeof v === "number" ? v : parseInt(String(v), 10);
  return Number.isFinite(n) ? n : fallback;
};

export const toPrice = (v: unknown) => {
  const n = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isFinite(n) && n >= 0 ? n : null;
};

/** Imagen válida: ruta local del sitio o archivo en Cloudinary. */
export const isImageRef = (v: unknown): v is string =>
  typeof v === "string" && (isCloudinaryUrl(v) || /^\/(?!\/)[\w\-./]+$/.test(v));

export const cleanText = (v: unknown, max = 5000) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Normaliza traducciones { en: {name, description}, ... }. El español es la columna base, no se guarda aquí. */
export function cleanTranslations(raw: unknown) {
  const out: Record<string, { name?: string; description?: string }> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const code of locales) {
    if (code === "es") continue;
    const entry = (raw as Record<string, unknown>)[code];
    if (!entry || typeof entry !== "object") continue;
    const name = cleanText((entry as Record<string, unknown>).name, 200);
    const description = cleanText((entry as Record<string, unknown>).description, 6000);
    if (name || description) out[code] = { ...(name && { name }), ...(description && { description }) };
  }
  return out;
}

export const slugify = (text: string) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "servicio";

export { isSafeUrl };

import cloudinary from "@/lib/cloudinary/cloudinary";

/** Carpetas donde el panel puede subir archivos. */
export const UPLOAD_FOLDERS = ["iku/site", "iku/rooms", "iku/services"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export const isCloudinaryUrl = (url: unknown): url is string =>
  typeof url === "string" && /^https:\/\/res\.cloudinary\.com\//.test(url);

/** Extrae public_id y tipo de recurso de una URL de Cloudinary (soporta carpetas, versión y transformaciones). */
export function parseCloudinaryUrl(url: string): { publicId: string; resourceType: "image" | "video" | "raw" } | null {
  const m = url.match(/^https:\/\/res\.cloudinary\.com\/[^/]+\/(image|video|raw)\/upload\/(.+)$/);
  if (!m) return null;
  const segments = m[2].split("/");
  // Descarta transformaciones (f_auto,q_auto…) hasta la versión (v123) o el path real.
  while (segments.length > 1) {
    if (/^v\d+$/.test(segments[0])) { segments.shift(); break; }
    if (/^[a-z]{1,3}_[^/]*$/i.test(segments[0]) && !segments[0].includes(".")) { segments.shift(); continue; }
    break;
  }
  const path = segments.join("/").replace(/\.[a-z0-9]+$/i, "");
  return path ? { publicId: decodeURIComponent(path), resourceType: m[1] as "image" | "video" | "raw" } : null;
}

export const signUpload = (folder: UploadFolder) => {
  const timestamp = Math.round(Date.now() / 1000);
  const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, process.env.CLOUDINARY_API_SECRET as string);
  return {
    signature,
    timestamp,
    folder,
    apiKey: process.env.CLOUDINARY_API_KEY as string,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME as string,
  };
};

/** Borra un archivo de Cloudinary a partir de su URL. Ignora URLs que no son de Cloudinary. */
export const deleteByUrl = async (url: string) => {
  const parsed = isCloudinaryUrl(url) ? parseCloudinaryUrl(url) : null;
  if (!parsed) return;
  try {
    await cloudinary.uploader.destroy(parsed.publicId, { resource_type: parsed.resourceType, invalidate: true });
  } catch (error) {
    console.error("Error al eliminar archivo de Cloudinary:", error);
  }
};

export const deleteManyByUrl = async (urls: string[]) => {
  await Promise.all(urls.map(deleteByUrl));
};

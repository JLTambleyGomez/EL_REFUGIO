/** fetch JSON con manejo de errores uniforme para el panel. Lanza Error con el mensaje del servidor. */
export async function api<T = unknown>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {};
  const res = await fetch(url, {
    ...rest,
    headers: { ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...rest.headers },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || `Error ${res.status}`);
  return data as T;
}

export type UploadKind = "image" | "video";

const LIMITS: Record<UploadKind, number> = { image: 10 * 1024 * 1024, video: 100 * 1024 * 1024 };

/**
 * Sube un archivo directo a Cloudinary con una firma del servidor.
 * Evita el límite de ~4.5 MB de las funciones de Vercel, necesario para videos.
 */
export async function uploadToCloudinary(
  file: File,
  kind: UploadKind,
  folder: string,
  onProgress?: (percent: number) => void,
): Promise<string> {
  if (!file.type.startsWith(`${kind}/`)) throw new Error(kind === "image" ? "El archivo debe ser una imagen" : "El archivo debe ser un video");
  if (file.size > LIMITS[kind]) {
    throw new Error(`Máximo ${LIMITS[kind] / 1024 / 1024} MB para ${kind === "image" ? "imágenes" : "videos"} (este pesa ${(file.size / 1024 / 1024).toFixed(1)} MB)`);
  }

  const sig = await api<{ signature: string; timestamp: number; folder: string; apiKey: string; cloudName: string }>(
    "/api/admin/upload",
    { method: "POST", json: { folder } },
  );

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", sig.apiKey);
  form.append("timestamp", String(sig.timestamp));
  form.append("signature", sig.signature);
  form.append("folder", sig.folder);

  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${sig.cloudName}/${kind}/upload`);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onerror = () => reject(new Error("Error de red al subir el archivo"));
    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && res.secure_url) {
          // Los videos se sirven con calidad automática para ahorrar datos.
          resolve(kind === "video" ? res.secure_url.replace("/upload/", "/upload/q_auto/") : res.secure_url);
        } else {
          reject(new Error(res.error?.message || "Cloudinary rechazó el archivo"));
        }
      } catch {
        reject(new Error("Respuesta inválida de Cloudinary"));
      }
    };
    xhr.send(form);
  });
}

export const newId = () => `n${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;

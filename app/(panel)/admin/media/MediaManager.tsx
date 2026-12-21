"use client";

import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { uploadToCloudinary, type UploadKind } from "../_components/api";
import { MediaLibrary } from "../_components/MediaPicker";
import { useToast } from "../_components/Toaster";

export default function MediaManager() {
  const { notify } = useToast();
  const [kind, setKind] = useState<UploadKind>("image");
  const [progress, setProgress] = useState<number | null>(null);
  const [version, setVersion] = useState(0);

  async function onFile(file: File | undefined) {
    if (!file) return;
    try {
      setProgress(0);
      await uploadToCloudinary(file, kind, "iku/site", setProgress);
      notify("success", "Archivo subido");
      setVersion((v) => v + 1);
    } catch (e) {
      notify("error", e instanceof Error ? e.message : "No se pudo subir");
    } finally {
      setProgress(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6 md:p-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Biblioteca de medios</h1>
          <p className="mt-1 text-sm text-zinc-400">Archivos subidos a Cloudinary. Para usarlos, elígelos desde «Biblioteca» en cualquier campo de imagen o video.</p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-lime-500 px-5 py-2.5 text-sm font-bold text-black hover:bg-lime-400">
          {progress !== null ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
          {progress !== null ? `Subiendo ${progress}%` : `Subir ${kind === "image" ? "imagen" : "video"}`}
          <input
            type="file"
            className="hidden"
            accept={kind === "image" ? "image/*" : "video/mp4,video/webm,video/quicktime"}
            disabled={progress !== null}
            onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }}
          />
        </label>
      </header>

      <div role="tablist" className="flex w-fit overflow-hidden rounded-lg border border-white/10">
        {(["image", "video"] as const).map((k) => (
          <button key={k} role="tab" aria-selected={kind === k} onClick={() => setKind(k)} className={`px-5 py-2 text-sm font-medium ${kind === k ? "bg-lime-500 text-black" : "text-zinc-400 hover:bg-white/5"}`}>
            {k === "image" ? "Imágenes" : "Videos"}
          </button>
        ))}
      </div>

      <MediaLibrary key={`${kind}-${version}`} kind={kind} />
    </div>
  );
}

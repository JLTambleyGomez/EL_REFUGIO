"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ImageIcon, Library, Link2, RotateCcw, Trash2, Upload, Video, X, Loader2 } from "lucide-react";
import { api, uploadToCloudinary, type UploadKind } from "./api";
import { useToast } from "./Toaster";

interface Props {
  kind: UploadKind;
  value: string;
  onChange: (url: string) => void;
  /** Valor original del sitio; si se pasa, aparece el botón «Original». */
  original?: string;
  folder?: string;
  compact?: boolean;
}

export function MediaPreview({ kind, src, className = "" }: { kind: UploadKind; src: string; className?: string }) {
  if (!src) {
    return (
      <div className={`flex items-center justify-center rounded-lg border border-dashed border-white/15 bg-black/30 text-zinc-600 ${className}`}>
        {kind === "image" ? <ImageIcon size={22} /> : <Video size={22} />}
      </div>
    );
  }
  return kind === "image" ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={`rounded-lg border border-white/10 bg-black/30 object-cover ${className}`} />
  ) : (
    <video src={src} muted loop playsInline preload="metadata" className={`rounded-lg border border-white/10 bg-black object-cover ${className}`} />
  );
}

export default function MediaPicker({ kind, value, onChange, original, folder = "iku/site", compact }: Props) {
  const { notify } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [urlMode, setUrlMode] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");

  async function onFile(file: File | undefined) {
    if (!file) return;
    try {
      setProgress(0);
      onChange(await uploadToCloudinary(file, kind, folder, setProgress));
      notify("success", kind === "image" ? "Imagen subida" : "Video subido");
    } catch (e) {
      notify("error", e instanceof Error ? e.message : "No se pudo subir el archivo");
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function applyUrl() {
    const url = urlDraft.trim();
    if (url && !/^(\/(?!\/)|https:\/\/)/.test(url)) {
      notify("error", "La URL debe empezar por https:// o por /");
      return;
    }
    onChange(url);
    setUrlMode(false);
    setUrlDraft("");
  }

  const btn = "inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 disabled:opacity-50";

  return (
    <div className={`flex gap-3 ${compact ? "items-center" : "items-start"}`}>
      <MediaPreview kind={kind} src={value} className={compact ? "h-14 w-20 shrink-0" : "h-24 w-36 shrink-0"} />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className={btn} onClick={() => inputRef.current?.click()} disabled={progress !== null}>
            {progress !== null ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
            {progress !== null ? `${progress}%` : "Subir"}
          </button>
          <button type="button" className={btn} onClick={() => setLibraryOpen(true)}>
            <Library size={13} /> Biblioteca
          </button>
          <button type="button" className={btn} onClick={() => { setUrlMode((m) => !m); setUrlDraft(value); }}>
            <Link2 size={13} /> URL
          </button>
          {original !== undefined && original !== value && (
            <button type="button" className={btn} onClick={() => onChange(original)} title="Volver al archivo original del sitio">
              <RotateCcw size={13} /> Original
            </button>
          )}
          {value && (
            <button type="button" className={`${btn} hover:text-red-400`} onClick={() => onChange("")}>
              <Trash2 size={13} /> Quitar
            </button>
          )}
        </div>
        {urlMode && (
          <div className="flex gap-1.5">
            <input
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyUrl())}
              placeholder="https://… o /imagen.png"
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-white focus:border-lime-500 focus:outline-none"
            />
            <button type="button" className={btn} onClick={applyUrl}>Usar</button>
          </div>
        )}
        {value && <p className="truncate text-[10px] text-zinc-600" title={value}>{value}</p>}
        <input
          ref={inputRef}
          type="file"
          accept={kind === "image" ? "image/*" : "video/mp4,video/webm,video/quicktime"}
          className="hidden"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
      </div>
      {libraryOpen && (
        <MediaLibrary
          kind={kind}
          onClose={() => setLibraryOpen(false)}
          onPick={(url) => { onChange(url); setLibraryOpen(false); }}
        />
      )}
    </div>
  );
}

interface LibraryItem { url: string; publicId: string; bytes: number; createdAt: string }

/** Cuadrícula de archivos ya subidos a Cloudinary. Con onPick sirve de selector; sin él, de administrador. */
export function MediaLibrary({ kind, onPick, onClose }: { kind: UploadKind; onPick?: (url: string) => void; onClose?: () => void }) {
  const { notify } = useToast();
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (next?: string | null, reset = false) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ kind });
      if (next) qs.set("cursor", next);
      const res = await api<{ items: LibraryItem[]; nextCursor: string | null }>(`/api/admin/media?${qs}`);
      setItems((prev) => (reset ? res.items : [...prev, ...res.items]));
      setCursor(res.nextCursor);
    } catch (e) {
      notify("error", e instanceof Error ? e.message : "No se pudo cargar la biblioteca");
    } finally {
      setLoading(false);
    }
  }, [kind, notify]);

  useEffect(() => { load(null, true); }, [load]);

  async function remove(item: LibraryItem) {
    if (!confirm("¿Eliminar este archivo de Cloudinary? Si alguna sección lo usa, dejará de verse.")) return;
    try {
      await api("/api/admin/media", { method: "DELETE", json: { url: item.url } });
      setItems((all) => all.filter((i) => i.url !== item.url));
    } catch (e) {
      notify("error", e instanceof Error ? e.message : "No se pudo eliminar");
    }
  }

  const body = (
    <div className="space-y-4">
      {items.length === 0 && !loading && (
        <p className="py-10 text-center text-sm text-zinc-500">Aún no hay {kind === "image" ? "imágenes" : "videos"} subidos desde el panel.</p>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.url} className="group relative overflow-hidden rounded-xl border border-white/10 bg-zinc-900">
            <button type="button" disabled={!onPick} onClick={() => onPick?.(kind === "video" ? item.url.replace("/upload/", "/upload/q_auto/") : item.url)} className="block w-full text-left">
              <MediaPreview kind={kind} src={item.url} className="aspect-video w-full !rounded-none !border-0" />
              <p className="truncate px-2 py-1.5 text-[10px] text-zinc-500">{item.publicId.split("/").pop()} · {(item.bytes / 1024).toFixed(0)} KB</p>
            </button>
            <button
              type="button"
              onClick={() => remove(item)}
              aria-label="Eliminar"
              className="absolute right-1.5 top-1.5 rounded-md bg-black/70 p-1.5 text-zinc-300 opacity-0 transition-opacity hover:text-red-400 group-hover:opacity-100 focus:opacity-100"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>
      {loading && <p className="flex items-center justify-center gap-2 py-4 text-sm text-zinc-500"><Loader2 size={14} className="animate-spin" /> Cargando…</p>}
      {cursor && !loading && (
        <button type="button" onClick={() => load(cursor)} className="mx-auto block rounded-lg border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:bg-white/5">
          Cargar más
        </button>
      )}
    </div>
  );

  if (!onClose) return body;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true" aria-label="Biblioteca de medios">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col rounded-2xl border border-white/10 bg-zinc-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h3 className="font-bold">Biblioteca · {kind === "image" ? "imágenes" : "videos"}</h3>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="text-zinc-400 hover:text-white"><X size={18} /></button>
        </div>
        <div className="overflow-y-auto p-5">{body}</div>
      </div>
    </div>
  );
}

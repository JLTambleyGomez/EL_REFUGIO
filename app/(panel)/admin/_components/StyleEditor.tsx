"use client";

import { RotateCcw } from "lucide-react";
import { fontOptions } from "@/lib/cms/fontOptions";
import { mergeStyle } from "@/lib/cms/resolve";
import type { SectionDef, SectionStyle } from "@/lib/cms/types";
import MediaPicker from "./MediaPicker";
import { ColorField, Label, Switch, inputClass } from "./controls";

const paddingOptions = [
  { value: "", label: "Predeterminado" },
  { value: "none", label: "Sin espacio" },
  { value: "sm", label: "Pequeño" },
  { value: "md", label: "Medio" },
  { value: "lg", label: "Grande" },
  { value: "xl", label: "Muy grande" },
];

type StoredStyle = Record<string, unknown> | undefined;

interface Props {
  section: SectionDef;
  stored: StoredStyle;
  /** null = restablecer todo el estilo de la sección. */
  onChange: (next: Record<string, unknown> | null) => void;
}

/** Controles de apariencia de una sección: fondo, video, color de texto, fuentes, espaciado y visibilidad. */
export default function StyleEditor({ section, stored, onChange }: Props) {
  const defaults = section.styleDefaults ?? {};
  const effective = mergeStyle(defaults, stored);
  const allowed = (key: keyof SectionStyle) => !section.styleOptions || section.styleOptions.includes(key);

  /** Guarda un valor; vaciarlo quita el estilo propio (o el inicial, con null explícito). */
  function set(key: keyof SectionStyle, value: unknown) {
    const next: Record<string, unknown> = { ...(stored ?? {}) };
    const empty = value === undefined || value === "" || value === false;
    if (empty) {
      if (defaults[key] !== undefined) next[key] = null;
      else delete next[key];
    } else {
      next[key] = value;
    }
    onChange(Object.keys(next).length ? next : null);
  }

  const hasBackdrop = !!(effective.bgImage || effective.bgVideo);
  const modified = !!stored && Object.keys(stored).length > 0;

  return (
    <div className="space-y-4 rounded-xl border border-lime-500/20 bg-lime-500/[0.04] p-4">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold uppercase tracking-widest text-lime-400">Apariencia de la sección</h4>
        {modified && (
          <button type="button" onClick={() => onChange(null)} className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white">
            <RotateCcw size={12} /> Restablecer apariencia
          </button>
        )}
      </div>

      {allowed("hidden") && (
        <Switch checked={!effective.hidden} onChange={(visible) => set("hidden", !visible)} label="Mostrar esta sección en el sitio" />
      )}

      {allowed("bgColor") && (
        <div>
          <Label hint="Si hay imagen o video de fondo, el color queda detrás.">Color de fondo</Label>
          <ColorField value={effective.bgColor ?? ""} onChange={(v) => set("bgColor", v)} />
        </div>
      )}

      {allowed("bgImage") && (
        <div>
          <Label>Imagen de fondo</Label>
          <MediaPicker kind="image" value={effective.bgImage ?? ""} onChange={(v) => set("bgImage", v)} original={defaults.bgImage} />
        </div>
      )}

      {allowed("bgVideo") && (
        <div>
          <Label hint="Se reproduce en bucle y sin sonido. Máximo 100 MB; mejor menos de 10 MB para que cargue rápido.">Video de fondo</Label>
          <MediaPicker kind="video" value={effective.bgVideo ?? ""} onChange={(v) => set("bgVideo", v)} original={defaults.bgVideo} />
        </div>
      )}

      {allowed("overlayColor") && hasBackdrop && (
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <div>
            <Label hint="Capa sobre la imagen/video para que el texto se lea.">Capa de color</Label>
            <ColorField value={effective.overlayColor ?? ""} onChange={(v) => set("overlayColor", v)} fallback="#000000" />
          </div>
          <div className="sm:w-44">
            <Label>Intensidad: {effective.overlayOpacity ?? 0}%</Label>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={effective.overlayOpacity ?? 0}
              onChange={(e) => set("overlayOpacity", Number(e.target.value))}
              className="w-full accent-lime-500"
              aria-label="Intensidad de la capa"
            />
          </div>
        </div>
      )}

      {allowed("textColor") && (
        <div>
          <Label hint="Cambia el color de títulos y textos de esta sección (no el de los botones).">Color del texto</Label>
          <ColorField value={effective.textColor ?? ""} onChange={(v) => set("textColor", v)} />
        </div>
      )}

      {allowed("accentColor") && (
        <div>
          <Label hint="Para las palabras destacadas con [[ ]].">Color de acento</Label>
          <ColorField value={effective.accentColor ?? ""} onChange={(v) => set("accentColor", v)} />
        </div>
      )}

      {(allowed("fontHeading") || allowed("fontBody")) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {allowed("fontHeading") && (
            <div>
              <Label>Fuente de títulos</Label>
              <select value={effective.fontHeading ?? ""} onChange={(e) => set("fontHeading", e.target.value)} className={inputClass}>
                <option value="">Predeterminada del sitio</option>
                {fontOptions.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
            </div>
          )}
          {allowed("fontBody") && (
            <div>
              <Label>Fuente de textos</Label>
              <select value={effective.fontBody ?? ""} onChange={(e) => set("fontBody", e.target.value)} className={inputClass}>
                <option value="">Predeterminada del sitio</option>
                {fontOptions.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
            </div>
          )}
        </div>
      )}

      {allowed("paddingY") && (
        <div>
          <Label>Espacio vertical interno</Label>
          <select value={effective.paddingY ?? ""} onChange={(e) => set("paddingY", e.target.value)} className={inputClass}>
            {paddingOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      )}
    </div>
  );
}

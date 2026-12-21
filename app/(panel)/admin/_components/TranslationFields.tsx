"use client";

import { useState } from "react";
import { locales, localeNames, type Locale } from "@/lib/i18n/config";
import { inputClass, Label } from "./controls";

export type TranslationMap = Partial<Record<Exclude<Locale, "es">, { name?: string; description?: string }>>;

const others = locales.filter((l): l is Exclude<Locale, "es"> => l !== "es");

/** Nombre y descripción en los idiomas distintos al español (que es el texto base del formulario). */
export default function TranslationFields({
  value,
  onChange,
  withDescription = true,
}: {
  value: TranslationMap;
  onChange: (next: TranslationMap) => void;
  withDescription?: boolean;
}) {
  const [active, setActive] = useState<Exclude<Locale, "es">>("en");
  const current = value[active] ?? {};
  const set = (patch: { name?: string; description?: string }) => onChange({ ...value, [active]: { ...current, ...patch } });

  return (
    <fieldset className="space-y-3 rounded-xl border border-white/10 p-4">
      <legend className="px-2 text-xs font-bold uppercase tracking-widest text-zinc-500">Traducciones</legend>
      <div role="tablist" className="flex gap-1">
        {others.map((code) => {
          const filled = !!(value[code]?.name || value[code]?.description);
          return (
            <button
              key={code}
              type="button"
              role="tab"
              aria-selected={code === active}
              onClick={() => setActive(code)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold uppercase ${code === active ? "bg-lime-500 text-black" : "bg-white/5 text-zinc-400 hover:bg-white/10"}`}
            >
              {code}
              {filled && <span className="ml-1 text-[9px]">●</span>}
            </button>
          );
        })}
      </div>
      <div>
        <Label>Nombre en {localeNames[active]}</Label>
        <input value={current.name ?? ""} onChange={(e) => set({ name: e.target.value })} className={inputClass} maxLength={200} />
      </div>
      {withDescription && (
        <div>
          <Label hint="Si lo dejas vacío, el sitio muestra el texto en español.">Descripción en {localeNames[active]}</Label>
          <textarea value={current.description ?? ""} onChange={(e) => set({ description: e.target.value })} rows={5} className={`${inputClass} resize-y`} maxLength={6000} />
        </div>
      )}
    </fieldset>
  );
}

/** Quita traducciones vacías antes de enviar. */
export const compactTranslations = (value: TranslationMap): TranslationMap => {
  const out: TranslationMap = {};
  for (const code of others) {
    const name = value[code]?.name?.trim();
    const description = value[code]?.description?.trim();
    if (name || description) out[code] = { ...(name && { name }), ...(description && { description }) };
  }
  return out;
};

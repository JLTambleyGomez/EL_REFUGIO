"use client";

import { useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { iconMap, iconNames } from "@/lib/cms/icons";

export const inputClass =
  "w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-lime-500 focus:outline-none";

export function Label({ children, hint, right }: { children: ReactNode; hint?: string; right?: ReactNode }) {
  return (
    <div className="mb-1.5 flex items-start justify-between gap-2">
      <div>
        <span className="block text-xs font-semibold text-zinc-300">{children}</span>
        {hint && <span className="mt-0.5 block text-[11px] leading-snug text-zinc-500">{hint}</span>}
      </div>
      {right}
    </div>
  );
}

export function ColorField({
  value,
  onChange,
  fallback = "#000000",
  allowEmpty = true,
  original,
}: {
  value: string;
  onChange: (v: string) => void;
  /** Color que muestra el selector cuando no hay valor. */
  fallback?: string;
  allowEmpty?: boolean;
  original?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? value;
  const valid = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);

  function commit(raw: string) {
    const v = raw.trim();
    if (v === "" && allowEmpty) onChange("");
    else if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v)) onChange(v);
    setDraft(null);
  }

  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        aria-label="Elegir color"
        value={valid && value.length === 7 ? value : /^#[0-9a-f]{3}$/i.test(value) ? `#${[...value.slice(1)].map((c) => c + c).join("")}` : fallback}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-12 cursor-pointer rounded-md border border-white/10 bg-transparent p-0.5"
      />
      <input
        value={shown}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && commit((e.target as HTMLInputElement).value)}
        placeholder={allowEmpty ? "Predeterminado" : "#000000"}
        className={`${inputClass} font-mono`}
        maxLength={9}
      />
      {original !== undefined && original !== value && (
        <button type="button" title="Restablecer" onClick={() => onChange(original)} className="shrink-0 rounded-md border border-white/10 p-2 text-zinc-400 hover:text-white">
          <RotateCcw size={14} />
        </button>
      )}
      {allowEmpty && value && original === undefined && (
        <button type="button" title="Quitar (usar el predeterminado)" onClick={() => onChange("")} className="shrink-0 rounded-md border border-white/10 p-2 text-zinc-400 hover:text-white">
          <RotateCcw size={14} />
        </button>
      )}
    </div>
  );
}

export function IconPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const Current = iconMap[value];
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-zinc-200 hover:border-white/30"
      >
        {Current ? <Current size={18} /> : null}
        <span>{value || "Elegir ícono"}</span>
      </button>
      {open && (
        <div className="mt-2 grid grid-cols-6 gap-1.5 rounded-xl border border-white/10 bg-zinc-900 p-2 sm:grid-cols-8">
          {iconNames.map((name) => {
            const Icon = iconMap[name];
            return (
              <button
                key={name}
                type="button"
                title={name}
                aria-label={name}
                aria-pressed={name === value}
                onClick={() => { onChange(name); setOpen(false); }}
                className={`flex aspect-square items-center justify-center rounded-lg transition-colors ${
                  name === value ? "bg-lime-500 text-black" : "text-zinc-300 hover:bg-white/10"
                }`}
              >
                <Icon size={18} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4">
      <span className="text-sm text-zinc-200">{label}</span>
      <span className="relative inline-flex">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="h-6 w-11 rounded-full bg-zinc-700 transition-colors peer-checked:bg-lime-500 peer-focus-visible:ring-2 peer-focus-visible:ring-lime-400" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

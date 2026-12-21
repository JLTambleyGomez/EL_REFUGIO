"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Copy, Plus, Trash2 } from "lucide-react";
import { fontOptions } from "@/lib/cms/fontOptions";
import { resolveItemText } from "@/lib/cms/resolve";
import type { FieldDef, L, ListItem } from "@/lib/cms/types";
import { localeNames, type Locale } from "@/lib/i18n/config";
import MediaPicker from "./MediaPicker";
import { ColorField, IconPicker, Label, inputClass } from "./controls";
import { newId } from "./api";

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

const PAGE_SUGGESTIONS = ["/", "/rooms", "/services", "/purpose", "/contact"];

interface Props {
  field: FieldDef;
  value: unknown;
  onChange: (value: unknown) => void;
  locale: Locale;
  /** En una lista, el valor «original» no aplica. */
  inList?: boolean;
  idPrefix: string;
}

/** Valor vacío de un campo, para ítems nuevos de una lista. */
const emptyValue = (field: FieldDef): unknown => (field.localized ? {} : field.type === "list" ? [] : "");

export default function FieldEditor({ field, value, onChange, locale, inList, idPrefix }: Props) {
  const id = `${idPrefix}-${field.key}`;
  const original = inList ? undefined : field.default;

  if (field.type === "list") {
    return <ListEditor field={field} items={(Array.isArray(value) ? value : []) as ListItem[]} onChange={onChange} locale={locale} idPrefix={id} />;
  }

  const body = (() => {
    switch (field.type) {
      case "text":
      case "textarea": {
        if (field.localized) {
          const map = isRecord(value) ? (value as Partial<L>) : {};
          const current = map[locale] ?? "";
          const fallbackHint = inList ? resolveItemText(map, "es") : (original as L | undefined)?.[locale];
          const set = (v: string) => onChange({ ...map, [locale]: v });
          return field.type === "textarea" || /\n/.test(current) || (field.hint ?? "").includes("Enter") ? (
            <textarea id={id} value={current} onChange={(e) => set(e.target.value)} rows={field.type === "textarea" ? 4 : 2} placeholder={fallbackHint} className={`${inputClass} resize-y`} />
          ) : (
            <input id={id} value={current} onChange={(e) => set(e.target.value)} placeholder={fallbackHint} className={inputClass} />
          );
        }
        const current = typeof value === "string" ? value : "";
        return field.type === "textarea" ? (
          <textarea id={id} value={current} onChange={(e) => onChange(e.target.value)} rows={4} className={`${inputClass} resize-y`} />
        ) : (
          <input id={id} value={current} onChange={(e) => onChange(e.target.value)} className={inputClass} />
        );
      }
      case "image":
      case "video":
        return (
          <MediaPicker
            kind={field.type}
            value={typeof value === "string" ? value : ""}
            onChange={onChange}
            original={inList ? undefined : (original as string)}
            compact={inList}
          />
        );
      case "color":
        return <ColorField value={typeof value === "string" ? value : ""} onChange={onChange} original={original as string | undefined} allowEmpty={false} />;
      case "url": {
        const listId = `${id}-pages`;
        return (
          <>
            <input id={id} list={listId} value={typeof value === "string" ? value : ""} onChange={(e) => onChange(e.target.value)} placeholder="/rooms, https://…, mailto:…" className={inputClass} />
            <datalist id={listId}>{PAGE_SUGGESTIONS.map((p) => <option key={p} value={p} />)}</datalist>
          </>
        );
      }
      case "icon":
        return <IconPicker value={typeof value === "string" ? value : ""} onChange={onChange} />;
      case "select": {
        const options = field.hint === "font" ? fontOptions : (field.options ?? []);
        return (
          <select id={id} value={typeof value === "string" ? value : ""} onChange={(e) => onChange(e.target.value)} className={inputClass}>
            {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        );
      }
      default:
        return null;
    }
  })();

  const showMissing = field.localized && isRecord(value) && (value[locale] ?? "") === "" && locale !== "es" && resolveItemText(value, "es") !== "";

  return (
    <div>
      <label htmlFor={id}>
        <Label
          hint={field.hint && field.hint !== "font" ? field.hint : undefined}
          right={showMissing ? <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">Sin traducir a {localeNames[locale]}</span> : undefined}
        >
          {field.label}
        </Label>
      </label>
      {body}
    </div>
  );
}

function ListEditor({
  field, items, onChange, locale, idPrefix,
}: {
  field: FieldDef; items: ListItem[]; onChange: (v: unknown) => void; locale: Locale; idPrefix: string;
}) {
  const [open, setOpen] = useState<Set<string>>(new Set());

  const toggle = (id: string) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const update = (index: number, key: string, value: unknown) =>
    onChange(items.map((it, i) => (i === index ? { ...it, [key]: value } : it)));
  const move = (index: number, dir: -1 | 1) => {
    const to = index + dir;
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    [next[index], next[to]] = [next[to], next[index]];
    onChange(next);
  };
  const remove = (index: number) => {
    if (!confirm(`¿Eliminar este ${field.itemLabel ?? "ítem"}?`)) return;
    onChange(items.filter((_, i) => i !== index));
  };
  const duplicate = (index: number) => {
    const copy = { ...items[index], id: newId() };
    const next = [...items];
    next.splice(index + 1, 0, copy);
    onChange(next);
    setOpen((s) => new Set(s).add(copy.id));
  };
  const add = () => {
    const item: ListItem = { id: newId() };
    for (const sub of field.fields ?? []) item[sub.key] = emptyValue(sub);
    onChange([...items, item]);
    setOpen((s) => new Set(s).add(item.id));
  };

  const iconBtn = "rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div>
      <Label>{field.label}</Label>
      <div className="space-y-2">
        {items.length === 0 && <p className="rounded-lg border border-dashed border-white/10 py-4 text-center text-xs text-zinc-500">Sin elementos todavía.</p>}
        {items.map((item, index) => {
          const isOpen = open.has(item.id);
          const title = (field.itemTitle && resolveItemText(item[field.itemTitle], locale)) || `${field.itemLabel ?? "Ítem"} ${index + 1}`;
          return (
            <div key={item.id} className="rounded-xl border border-white/10 bg-white/[0.03]">
              <div className="flex items-center gap-1 px-2 py-1.5">
                <button type="button" onClick={() => toggle(item.id)} aria-expanded={isOpen} className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 py-1 text-left text-sm font-medium text-zinc-200 hover:bg-white/5">
                  <ChevronDown size={14} className={`shrink-0 transition-transform ${isOpen ? "" : "-rotate-90"}`} />
                  <span className="truncate">{title.replace(/\n/g, " ")}</span>
                </button>
                <button type="button" className={iconBtn} onClick={() => move(index, -1)} disabled={index === 0} aria-label="Subir"><ArrowUp size={14} /></button>
                <button type="button" className={iconBtn} onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label="Bajar"><ArrowDown size={14} /></button>
                <button type="button" className={iconBtn} onClick={() => duplicate(index)} aria-label="Duplicar"><Copy size={14} /></button>
                <button type="button" className={`${iconBtn} hover:!text-red-400`} onClick={() => remove(index)} aria-label="Eliminar"><Trash2 size={14} /></button>
              </div>
              {isOpen && (
                <div className="space-y-4 border-t border-white/10 p-3">
                  {(field.fields ?? []).map((sub) => (
                    <FieldEditor
                      key={sub.key}
                      field={sub}
                      value={item[sub.key]}
                      onChange={(v) => update(index, sub.key, v)}
                      locale={locale}
                      inList
                      idPrefix={`${idPrefix}-${item.id}`}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <button type="button" onClick={add} className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10">
        <Plus size={14} /> Agregar {field.itemLabel ?? "ítem"}
      </button>
    </div>
  );
}

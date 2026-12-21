"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Eye, Loader2, Monitor, RotateCcw, Save, Smartphone, Tablet, Undo2 } from "lucide-react";
import type { FieldDef, L, PageDef, SectionDef } from "@/lib/cms/types";
import { locales, localeNames, type Locale } from "@/lib/i18n/config";
import FieldEditor from "./FieldEditor";
import StyleEditor from "./StyleEditor";
import { api } from "./api";
import { useToast } from "./Toaster";

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const keyOf = (page: string, section: string, field: string) => `${page}.${section}.${field}`;
const styleKeyOf = (page: string, section: string) => `${page}.${section}.$style`;

/** Valor que ve el editor: lo guardado sobre lo original. */
function effective(field: FieldDef, raw: unknown): unknown {
  if (field.type === "list") return Array.isArray(raw) ? raw : field.default;
  if (field.localized) return { ...(field.default as L), ...(isRecord(raw) ? raw : {}) };
  return typeof raw === "string" ? raw : field.default;
}

const devices = [
  { id: "desktop", label: "Escritorio", icon: Monitor, width: "100%" },
  { id: "tablet", label: "Tableta", icon: Tablet, width: "768px" },
  { id: "mobile", label: "Móvil", icon: Smartphone, width: "390px" },
] as const;

interface Props {
  page: PageDef;
  initialEntries: Record<string, unknown>;
}

export default function ContentEditor({ page, initialEntries }: Props) {
  const { notify } = useToast();
  const [entries, setEntries] = useState(initialEntries);
  // Cambios sin guardar. null = restablecer al original.
  const [draft, setDraft] = useState<Record<string, unknown>>({});
  const [locale, setLocale] = useState<Locale>("es");
  const [openSection, setOpenSection] = useState<string | null>(page.sections[0]?.id ?? null);
  const [device, setDevice] = useState<(typeof devices)[number]["id"]>("desktop");
  const [saving, setSaving] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const dirtyCount = Object.keys(draft).length;

  useEffect(() => {
    if (!dirtyCount) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirtyCount]);

  const raw = useCallback((key: string) => (key in draft ? (draft[key] === null ? undefined : draft[key]) : entries[key]), [draft, entries]);
  const isModified = useCallback((key: string) => (key in draft ? draft[key] !== null : key in entries), [draft, entries]);
  const setValue = (key: string, value: unknown) => setDraft((d) => ({ ...d, [key]: value }));

  async function save() {
    if (!dirtyCount) return;
    setSaving(true);
    try {
      await api("/api/admin/content", { method: "PUT", json: { entries: draft } });
      setEntries((prev) => {
        const next = { ...prev };
        for (const [k, v] of Object.entries(draft)) {
          if (v === null) delete next[k];
          else next[k] = v;
        }
        return next;
      });
      setDraft({});
      setPreviewKey((k) => k + 1);
      notify("success", "Cambios guardados y publicados");
    } catch (e) {
      notify("error", e instanceof Error ? e.message : "No se pudo guardar");
    } finally {
      setSaving(false);
    }
  }

  function resetSection(section: SectionDef) {
    if (!confirm(`¿Restablecer «${section.label}» a los textos y estilos originales? Se aplica al guardar.`)) return;
    setDraft((d) => {
      const next = { ...d };
      for (const f of section.fields) next[keyOf(page.id, section.id, f.key)] = null;
      if (section.styled) next[styleKeyOf(page.id, section.id)] = null;
      return next;
    });
  }

  function scrollPreview(section: SectionDef) {
    setMobileTab("preview");
    const id = `${page.id}-${section.id}`;
    // Mismo origen: se puede mover el scroll del iframe directamente.
    setTimeout(() => iframeRef.current?.contentWindow?.document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  const previewSrc = useMemo(() => `/${locale}${page.path}`, [locale, page.path]);
  const width = devices.find((d) => d.id === device)!.width;

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col md:h-dvh">
      {/* Barra superior */}
      <div className="flex flex-wrap items-center gap-3 border-b border-white/10 bg-zinc-950 px-4 py-3">
        <div className="mr-auto min-w-0">
          <h1 className="truncate text-lg font-bold">{page.label}</h1>
          <p className="text-[11px] text-zinc-500">{dirtyCount ? `${dirtyCount} cambio${dirtyCount > 1 ? "s" : ""} sin guardar` : "Todo guardado"}</p>
        </div>

        <div role="tablist" aria-label="Idioma que estás editando" className="flex overflow-hidden rounded-lg border border-white/10">
          {locales.map((code) => (
            <button
              key={code}
              role="tab"
              aria-selected={code === locale}
              title={localeNames[code]}
              onClick={() => setLocale(code)}
              className={`px-3 py-1.5 text-xs font-bold uppercase transition-colors ${code === locale ? "bg-lime-500 text-black" : "text-zinc-400 hover:bg-white/5"}`}
            >
              {code}
            </button>
          ))}
        </div>

        <div className="hidden items-center overflow-hidden rounded-lg border border-white/10 lg:flex">
          {devices.map((d) => (
            <button
              key={d.id}
              title={d.label}
              aria-label={d.label}
              aria-pressed={d.id === device}
              onClick={() => setDevice(d.id)}
              className={`p-2 transition-colors ${d.id === device ? "bg-white/10 text-white" : "text-zinc-500 hover:text-white"}`}
            >
              <d.icon size={15} />
            </button>
          ))}
        </div>

        {dirtyCount > 0 && (
          <button
            onClick={() => { if (confirm("¿Descartar todos los cambios sin guardar?")) setDraft({}); }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 hover:bg-white/5"
          >
            <Undo2 size={14} /> Descartar
          </button>
        )}
        <button
          onClick={save}
          disabled={!dirtyCount || saving}
          className="inline-flex items-center gap-2 rounded-lg bg-lime-500 px-4 py-2 text-sm font-bold text-black transition-all hover:bg-lime-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          Guardar y publicar
        </button>
      </div>

      {/* Pestañas móviles */}
      <div className="flex border-b border-white/10 lg:hidden">
        {(["edit", "preview"] as const).map((t) => (
          <button key={t} onClick={() => setMobileTab(t)} className={`flex-1 py-2.5 text-sm font-medium ${mobileTab === t ? "border-b-2 border-lime-500 text-white" : "text-zinc-500"}`}>
            {t === "edit" ? "Editar" : "Vista previa"}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(380px,520px)_1fr]">
        {/* Editor */}
        <div className={`min-h-0 space-y-3 overflow-y-auto border-r border-white/10 p-4 ${mobileTab === "preview" ? "hidden lg:block" : ""}`}>
          {page.sections.map((section) => {
            const open = openSection === section.id;
            const sectionModified = section.fields.some((f) => isModified(keyOf(page.id, section.id, f.key))) || (section.styled && isModified(styleKeyOf(page.id, section.id)));
            return (
              <section key={section.id} className="rounded-2xl border border-white/10 bg-zinc-900/60">
                <div className="flex items-center gap-1 pr-2">
                  <button
                    type="button"
                    onClick={() => setOpenSection(open ? null : section.id)}
                    aria-expanded={open}
                    className="flex min-w-0 flex-1 items-center gap-2 px-4 py-3 text-left"
                  >
                    <ChevronDown size={16} className={`shrink-0 text-zinc-500 transition-transform ${open ? "" : "-rotate-90"}`} />
                    <span className="truncate font-semibold">{section.label}</span>
                    {sectionModified && <span className="h-2 w-2 shrink-0 rounded-full bg-lime-400" title="Personalizada" />}
                  </button>
                  {section.styled && section.id !== "navbar" && (
                    <button type="button" onClick={() => scrollPreview(section)} title="Ver en la vista previa" aria-label="Ver en la vista previa" className="rounded-md p-2 text-zinc-500 hover:bg-white/5 hover:text-white">
                      <Eye size={15} />
                    </button>
                  )}
                  {sectionModified && (
                    <button type="button" onClick={() => resetSection(section)} title="Restablecer sección" aria-label="Restablecer sección" className="rounded-md p-2 text-zinc-500 hover:bg-white/5 hover:text-white">
                      <RotateCcw size={15} />
                    </button>
                  )}
                </div>

                {open && (
                  <div className="space-y-5 border-t border-white/10 p-4">
                    {section.description && <p className="text-xs leading-relaxed text-zinc-500">{section.description}</p>}
                    {section.fields.map((field) => {
                      const key = keyOf(page.id, section.id, field.key);
                      return (
                        <FieldEditor
                          key={key}
                          field={field}
                          value={effective(field, raw(key))}
                          onChange={(v) => setValue(key, v)}
                          locale={locale}
                          idPrefix={key.replace(/\./g, "-")}
                        />
                      );
                    })}
                    {section.styled && (
                      <StyleEditor
                        section={section}
                        stored={isRecord(raw(styleKeyOf(page.id, section.id))) ? (raw(styleKeyOf(page.id, section.id)) as Record<string, unknown>) : undefined}
                        onChange={(next) => setValue(styleKeyOf(page.id, section.id), next)}
                      />
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Vista previa */}
        <div className={`min-h-0 flex-col bg-zinc-900/40 ${mobileTab === "edit" ? "hidden lg:flex" : "flex"}`}>
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs text-zinc-500">
            <span className="truncate">{previewSrc}</span>
            <a href={previewSrc} target="_blank" rel="noopener noreferrer" className="shrink-0 hover:text-white">Abrir en pestaña nueva ↗</a>
          </div>
          <div className="flex min-h-0 flex-1 justify-center overflow-auto p-3">
            <iframe
              key={`${previewKey}-${locale}`}
              ref={iframeRef}
              src={previewSrc}
              title="Vista previa del sitio"
              style={{ width }}
              className="h-full max-w-full rounded-xl border border-white/10 bg-black transition-[width] duration-300"
            />
          </div>
          <p className="border-t border-white/10 px-4 py-2 text-[11px] text-zinc-600">
            La vista previa muestra lo ya publicado. Pulsa «Guardar y publicar» para verla actualizada.
          </p>
        </div>
      </div>
    </div>
  );
}

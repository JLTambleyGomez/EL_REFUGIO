"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { api } from "../_components/api";
import { Label, Switch, inputClass } from "../_components/controls";
import MediaPicker from "../_components/MediaPicker";
import TranslationFields, { compactTranslations, type TranslationMap } from "../_components/TranslationFields";
import { useToast } from "../_components/Toaster";

export interface ServiceData {
  id?: number;
  name: string;
  description: string;
  price: number;
  /** true = extra incluido sin costo en la habitación (WiFi, armario…). */
  extra: boolean;
  image: string;
  roomIds: number[];
  translations: TranslationMap;
}

const blank: ServiceData = { name: "", description: "", price: 0, extra: false, image: "", roomIds: [], translations: {} };

export default function ServicesManager({ initialServices, rooms }: { initialServices: ServiceData[]; rooms: Array<{ id: number; name: string }> }) {
  const router = useRouter();
  const { notify } = useToast();
  const [editing, setEditing] = useState<ServiceData | null>(null);

  async function remove(service: ServiceData) {
    if (!confirm(`¿Eliminar «${service.name}»? No se puede deshacer.`)) return;
    try {
      await api(`/api/services/${service.id}`, { method: "DELETE" });
      notify("success", "Servicio eliminado");
      router.refresh();
    } catch (e) {
      notify("error", e instanceof Error ? e.message : "No se pudo eliminar");
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6 md:p-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Servicios y extras</h1>
          <p className="mt-1 text-sm text-zinc-400">Aparecen como «servicios incluidos» en cada habitación donde los marques.</p>
        </div>
        <button onClick={() => setEditing({ ...blank })} className="inline-flex items-center gap-2 rounded-full bg-lime-500 px-5 py-2.5 text-sm font-bold text-black hover:bg-lime-400">
          <Plus size={16} /> Nuevo servicio
        </button>
      </header>

      {initialServices.length === 0 && <p className="rounded-2xl border border-dashed border-white/10 py-16 text-center text-zinc-500">Todavía no hay servicios.</p>}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {initialServices.map((s) => (
          <article key={s.id} className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900">
            <div className="relative h-36 bg-zinc-800">
              {s.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.image} alt="" className="h-full w-full object-cover opacity-80" />
              )}
              <span className={`absolute left-3 top-3 rounded-md px-2 py-1 text-[10px] font-bold uppercase ${s.extra ? "bg-zinc-900/80 text-zinc-300" : "bg-lime-500/80 text-black"}`}>
                {s.extra ? "Incluido" : "Con costo"}
              </span>
            </div>
            <div className="space-y-2 p-4">
              <h2 className="font-bold">{s.name}</h2>
              {!s.extra && <p className="font-mono text-sm text-lime-400">${s.price.toLocaleString("es-CO")} COP</p>}
              <p className="line-clamp-2 text-xs italic text-zinc-500">{s.description}</p>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setEditing(s)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/5 py-2 text-xs font-medium hover:bg-white/10"><Pencil size={13} /> Editar</button>
                <button onClick={() => remove(s)} aria-label="Eliminar" className="rounded-lg bg-white/5 px-3 hover:bg-white/10 hover:text-red-400"><Trash2 size={14} /></button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {editing && <ServiceForm initial={editing} rooms={rooms} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); router.refresh(); }} />}
    </div>
  );
}

function ServiceForm({ initial, rooms, onClose, onSaved }: { initial: ServiceData; rooms: Array<{ id: number; name: string }>; onClose: () => void; onSaved: () => void }) {
  const { notify } = useToast();
  const [s, setS] = useState<ServiceData>(initial);
  const [saving, setSaving] = useState(false);
  const patch = (p: Partial<ServiceData>) => setS((v) => ({ ...v, ...p }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!s.image) return notify("error", "Agrega una imagen");
    setSaving(true);
    try {
      await api(s.id ? `/api/services/${s.id}` : "/api/services", { method: s.id ? "PUT" : "POST", json: { ...s, translations: compactTranslations(s.translations) } });
      notify("success", s.id ? "Servicio actualizado" : "Servicio creado");
      onSaved();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "No se pudo guardar");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-start justify-center overflow-y-auto bg-black/80 p-4" role="dialog" aria-modal="true" aria-label="Editar servicio">
      <form onSubmit={submit} className="my-6 w-full max-w-2xl space-y-6 rounded-2xl border border-white/10 bg-zinc-950 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{s.id ? "Editar servicio" : "Nuevo servicio"}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="text-zinc-400 hover:text-white"><X size={20} /></button>
        </div>

        <div>
          <Label>Nombre (español)</Label>
          <input required value={s.name} onChange={(e) => patch({ name: e.target.value })} className={inputClass} maxLength={200} />
        </div>
        <div>
          <Label>Descripción (español)</Label>
          <textarea value={s.description} onChange={(e) => patch({ description: e.target.value })} rows={3} className={`${inputClass} resize-y`} maxLength={3000} />
        </div>

        <TranslationFields value={s.translations} onChange={(translations) => patch({ translations })} />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label hint="0 si no tiene costo.">Precio (COP)</Label>
            <input type="number" min={0} step={1000} value={s.price} onChange={(e) => patch({ price: Number(e.target.value) })} className={inputClass} />
          </div>
          <div className="flex items-end"><div className="w-full"><Switch checked={s.extra} onChange={(extra) => patch({ extra })} label="Incluido sin costo" /></div></div>
        </div>

        <div>
          <Label>Imagen o ícono</Label>
          <MediaPicker kind="image" value={s.image} onChange={(image) => patch({ image })} folder="iku/services" />
        </div>

        {rooms.length > 0 && (
          <div>
            <Label>Habitaciones que lo incluyen</Label>
            <div className="grid gap-2 rounded-xl border border-white/10 p-3 sm:grid-cols-2">
              {rooms.map((r) => (
                <label key={r.id} className="flex cursor-pointer items-center gap-2 text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    checked={s.roomIds.includes(r.id)}
                    onChange={(e) => patch({ roomIds: e.target.checked ? [...s.roomIds, r.id] : s.roomIds.filter((id) => id !== r.id) })}
                    className="accent-lime-500"
                  />
                  {r.name}
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-zinc-400 hover:text-white">Cancelar</button>
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-lime-500 px-5 py-2 text-sm font-bold text-black hover:bg-lime-400 disabled:opacity-50">
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Guardar
          </button>
        </div>
      </form>
    </div>
  );
}

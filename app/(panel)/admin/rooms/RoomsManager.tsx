"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, Pencil, Plus, Save, Trash2, Users, X } from "lucide-react";
import { api } from "../_components/api";
import { Label, Switch, inputClass } from "../_components/controls";
import MediaPicker from "../_components/MediaPicker";
import TranslationFields, { compactTranslations, type TranslationMap } from "../_components/TranslationFields";
import { useToast } from "../_components/Toaster";

export interface RoomData {
  id?: number;
  name: string;
  description: string;
  capacity: number;
  prices: number[];
  images: string[];
  active: boolean;
  serviceIds: number[];
  translations: TranslationMap;
}

const blank: RoomData = { name: "", description: "", capacity: 2, prices: [0, 0], images: [], active: true, serviceIds: [], translations: {} };

export default function RoomsManager({ initialRooms, services }: { initialRooms: RoomData[]; services: Array<{ id: number; name: string }> }) {
  const router = useRouter();
  const { notify } = useToast();
  const [editing, setEditing] = useState<RoomData | null>(null);

  async function toggle(room: RoomData) {
    try {
      await api(`/api/rooms/${room.id}`, { method: "PATCH", json: { active: !room.active } });
      router.refresh();
    } catch (e) {
      notify("error", e instanceof Error ? e.message : "No se pudo cambiar la visibilidad");
    }
  }

  async function remove(room: RoomData) {
    if (!confirm(`¿Eliminar «${room.name}»? También se borran sus fotos. No se puede deshacer.`)) return;
    try {
      await api(`/api/rooms/${room.id}`, { method: "DELETE" });
      notify("success", "Habitación eliminada");
      router.refresh();
    } catch (e) {
      notify("error", e instanceof Error ? e.message : "No se pudo eliminar");
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6 md:p-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Habitaciones</h1>
          <p className="mt-1 text-sm text-zinc-400">El texto base es español; agrega traducciones dentro de cada habitación.</p>
        </div>
        <button onClick={() => setEditing({ ...blank })} className="inline-flex items-center gap-2 rounded-full bg-lime-500 px-5 py-2.5 text-sm font-bold text-black hover:bg-lime-400">
          <Plus size={16} /> Nueva habitación
        </button>
      </header>

      {initialRooms.length === 0 && <p className="rounded-2xl border border-dashed border-white/10 py-16 text-center text-zinc-500">Todavía no hay habitaciones.</p>}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {initialRooms.map((room) => {
          const min = Math.min(...room.prices.filter((p) => p > 0), Infinity);
          return (
            <article key={room.id} className={`overflow-hidden rounded-2xl border bg-zinc-900 ${room.active ? "border-white/10" : "border-red-900/40 opacity-80"}`}>
              <div className="relative h-44 bg-zinc-800">
                {room.images[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={room.images[0]} alt="" className="h-full w-full object-cover" />
                )}
                <span className={`absolute left-3 top-3 rounded-md border px-2 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur ${room.active ? "border-lime-500/30 bg-lime-500/20 text-lime-300" : "border-red-500/30 bg-red-500/20 text-red-300"}`}>
                  {room.active ? "Visible" : "Oculta"}
                </span>
              </div>
              <div className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="line-clamp-2 font-bold">{room.name}</h2>
                  <span className="flex shrink-0 items-center gap-1 rounded-lg bg-lime-500/10 px-2 py-1 text-xs font-black text-lime-400"><Users size={12} />{room.capacity}</span>
                </div>
                <p className="line-clamp-2 text-xs text-zinc-500">{room.description}</p>
                <p className="text-sm text-zinc-300">{Number.isFinite(min) ? <>Desde <b>${min.toLocaleString("es-CO")}</b> COP</> : "Sin precio"}</p>
                <div className="flex gap-2 border-t border-white/5 pt-3">
                  <button onClick={() => setEditing(room)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/5 py-2 text-xs font-medium hover:bg-white/10"><Pencil size={13} /> Editar</button>
                  <button onClick={() => toggle(room)} title={room.active ? "Ocultar" : "Mostrar"} aria-label={room.active ? "Ocultar" : "Mostrar"} className="rounded-lg bg-white/5 px-3 hover:bg-white/10">{room.active ? <Eye size={14} /> : <EyeOff size={14} />}</button>
                  <button onClick={() => remove(room)} aria-label="Eliminar" className="rounded-lg bg-white/5 px-3 hover:bg-white/10 hover:text-red-400"><Trash2 size={14} /></button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {editing && <RoomForm initial={editing} services={services} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); router.refresh(); }} />}
    </div>
  );
}

function RoomForm({ initial, services, onClose, onSaved }: { initial: RoomData; services: Array<{ id: number; name: string }>; onClose: () => void; onSaved: () => void }) {
  const { notify } = useToast();
  const [room, setRoom] = useState<RoomData>(initial);
  const [saving, setSaving] = useState(false);

  const patch = (p: Partial<RoomData>) => setRoom((r) => ({ ...r, ...p }));

  function setCapacity(n: number) {
    const capacity = Math.min(50, Math.max(1, n || 1));
    const prices = Array.from({ length: capacity }, (_, i) => room.prices[i] ?? 0);
    patch({ capacity, prices });
  }

  const moveImage = (i: number, dir: -1 | 1) => {
    const to = i + dir;
    if (to < 0 || to >= room.images.length) return;
    const next = [...room.images];
    [next[i], next[to]] = [next[to], next[i]];
    patch({ images: next });
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (room.prices.some((p) => !(p >= 0))) return notify("error", "Revisa los precios");
    setSaving(true);
    try {
      const body = { ...room, translations: compactTranslations(room.translations) };
      await api(room.id ? `/api/rooms/${room.id}` : "/api/rooms", { method: room.id ? "PUT" : "POST", json: body });
      notify("success", room.id ? "Habitación actualizada" : "Habitación creada");
      onSaved();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "No se pudo guardar");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-start justify-center overflow-y-auto bg-black/80 p-4" role="dialog" aria-modal="true" aria-label="Editar habitación">
      <form onSubmit={submit} className="my-6 w-full max-w-3xl space-y-6 rounded-2xl border border-white/10 bg-zinc-950 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{room.id ? "Editar habitación" : "Nueva habitación"}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="text-zinc-400 hover:text-white"><X size={20} /></button>
        </div>

        <div>
          <Label>Nombre (español)</Label>
          <input required value={room.name} onChange={(e) => patch({ name: e.target.value })} className={inputClass} maxLength={200} />
        </div>
        <div>
          <Label>Descripción (español)</Label>
          <textarea value={room.description} onChange={(e) => patch({ description: e.target.value })} rows={6} className={`${inputClass} resize-y`} maxLength={6000} />
        </div>

        <TranslationFields value={room.translations} onChange={(translations) => patch({ translations })} />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label hint="Máximo de huéspedes. Define cuántos precios se piden.">Capacidad</Label>
            <input type="number" min={1} max={50} value={room.capacity} onChange={(e) => setCapacity(parseInt(e.target.value, 10))} className={inputClass} />
          </div>
          <div className="flex items-end"><div className="w-full"><Switch checked={room.active} onChange={(active) => patch({ active })} label="Visible en el sitio" /></div></div>
        </div>

        <div>
          <Label hint="Precio por noche en COP según el número de huéspedes.">Precios por ocupación</Label>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {room.prices.map((price, i) => (
              <div key={i}>
                <span className="mb-1 block text-[11px] text-zinc-500">{i + 1} {i === 0 ? "huésped" : "huéspedes"}</span>
                <input type="number" min={0} step={1000} value={price} onChange={(e) => patch({ prices: room.prices.map((p, j) => (j === i ? Number(e.target.value) : p)) })} className={inputClass} />
              </div>
            ))}
          </div>
        </div>

        <div>
          <Label hint="La primera es la portada. Usa las flechas para ordenar.">Fotos</Label>
          <div className="mb-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {room.images.map((src, i) => (
              <div key={src + i} className="group relative aspect-square overflow-hidden rounded-xl border border-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
                {i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-lime-500 px-1.5 py-0.5 text-[9px] font-bold text-black">PORTADA</span>}
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/70 p-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                  <button type="button" onClick={() => moveImage(i, -1)} disabled={i === 0} aria-label="Mover antes" className="p-1 disabled:opacity-30"><ArrowLeft size={14} /></button>
                  <button type="button" onClick={() => patch({ images: room.images.filter((_, j) => j !== i) })} aria-label="Quitar foto" className="p-1 hover:text-red-400"><Trash2 size={14} /></button>
                  <button type="button" onClick={() => moveImage(i, 1)} disabled={i === room.images.length - 1} aria-label="Mover después" className="p-1 disabled:opacity-30"><ArrowRight size={14} /></button>
                </div>
              </div>
            ))}
          </div>
          <MediaPicker kind="image" value="" onChange={(url) => url && patch({ images: [...room.images, url] })} folder="iku/rooms" compact />
        </div>

        {services.length > 0 && (
          <div>
            <Label>Servicios incluidos</Label>
            <div className="grid max-h-48 gap-2 overflow-y-auto rounded-xl border border-white/10 p-3 sm:grid-cols-2">
              {services.map((s) => (
                <label key={s.id} className="flex cursor-pointer items-center gap-2 text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    checked={room.serviceIds.includes(s.id)}
                    onChange={(e) => patch({ serviceIds: e.target.checked ? [...room.serviceIds, s.id] : room.serviceIds.filter((id) => id !== s.id) })}
                    className="accent-lime-500"
                  />
                  {s.name}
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

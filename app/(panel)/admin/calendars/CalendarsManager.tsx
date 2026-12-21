"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, Check, Copy, Download, Loader2, Lock, RefreshCw, Trash2, Upload } from "lucide-react";
import { api } from "../_components/api";
import { Label, inputClass } from "../_components/controls";
import { useToast } from "../_components/Toaster";

interface Feed { id: number; name: string; url: string; events: number; lastSyncAt: string | null; lastError: string | null }
interface Block { id: number; start: string; end: string; summary: string }
interface RoomCal { id: number; name: string; active: boolean; exportUrl: string; feeds: Feed[]; blocks: Block[] }

const when = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" }) : "nunca";
const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default function CalendarsManager({ rooms }: { rooms: RoomCal[] }) {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold">Calendarios y disponibilidad</h1>
        <p className="mt-1 max-w-3xl text-sm text-zinc-400">
          Sincroniza con Airbnb, Booking y otras plataformas para evitar reservas dobles. <b>Importa</b> el calendario de cada plataforma para que esas fechas se bloqueen aquí,
          y <b>exporta</b> el calendario de El Refugio pegando su enlace en cada plataforma. Las reservas pagadas en la web se bloquean solas.
        </p>
      </header>

      {rooms.length === 0 && <p className="rounded-2xl border border-dashed border-white/10 py-16 text-center text-zinc-500">Primero crea una habitación.</p>}
      {rooms.map((room) => <RoomCalendars key={room.id} room={room} />)}
    </div>
  );
}

function RoomCalendars({ room }: { room: RoomCal }) {
  const router = useRouter();
  const { notify } = useToast();
  const [copied, setCopied] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [feed, setFeed] = useState({ name: "", url: "" });
  const [block, setBlock] = useState({ start: "", end: "", summary: "" });

  const fail = (e: unknown, fallback: string) => notify("error", e instanceof Error ? e.message : fallback);

  async function copy() {
    try {
      await navigator.clipboard.writeText(room.exportUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify("error", "No se pudo copiar: selecciona el enlace y cópialo a mano");
    }
  }

  async function addFeed(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);
    try {
      const res = await api<{ sync: { ok: boolean; count: number; error?: string } }>("/api/admin/calendars", { method: "POST", json: { ...feed, roomId: room.id } });
      if (res.sync.ok) notify("success", `Calendario agregado: ${res.sync.count} fechas bloqueadas`);
      else notify("error", `Calendario guardado, pero no se pudo leer: ${res.sync.error}`);
      setFeed({ name: "", url: "" });
      router.refresh();
    } catch (err) {
      fail(err, "No se pudo agregar el calendario");
    } finally {
      setAdding(false);
    }
  }

  async function syncFeed(id: number) {
    setBusyId(id);
    try {
      const res = await api<{ sync: { ok: boolean; count: number; error?: string } }>(`/api/admin/calendars/${id}`, { method: "POST" });
      if (res.sync.ok) notify("success", `Sincronizado: ${res.sync.count} fechas`);
      else notify("error", res.sync.error ?? "No se pudo sincronizar");
      router.refresh();
    } catch (err) {
      fail(err, "No se pudo sincronizar");
    } finally {
      setBusyId(null);
    }
  }

  async function removeFeed(f: Feed) {
    if (!confirm(`¿Quitar «${f.name}»? Se liberan las fechas que bloqueaba (si otra plataforma no las bloquea).`)) return;
    try {
      await api(`/api/admin/calendars/${f.id}`, { method: "DELETE" });
      notify("success", "Calendario quitado");
      router.refresh();
    } catch (err) {
      fail(err, "No se pudo quitar");
    }
  }

  async function addBlock(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/api/admin/blocks", { method: "POST", json: { ...block, roomId: room.id } });
      notify("success", "Fechas bloqueadas");
      setBlock({ start: "", end: "", summary: "" });
      router.refresh();
    } catch (err) {
      fail(err, "No se pudo bloquear");
    }
  }

  async function removeBlock(id: number) {
    try {
      await api(`/api/admin/blocks/${id}`, { method: "DELETE" });
      router.refresh();
    } catch (err) {
      fail(err, "No se pudo quitar el bloqueo");
    }
  }

  return (
    <section className={`space-y-6 rounded-2xl border bg-zinc-900 p-6 ${room.active ? "border-white/10" : "border-red-900/40"}`}>
      <h2 className="text-xl font-bold">{room.name}{!room.active && <span className="ml-2 text-xs font-normal text-red-400">(oculta)</span>}</h2>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Exportar */}
        <div className="space-y-3 rounded-xl bg-black/30 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-lime-300"><Upload size={15} /> Nuestro calendario (para Airbnb, Booking…)</p>
          <p className="text-xs text-zinc-500">Copia este enlace y pégalo en cada plataforma en «Importar calendario» / «Sincronizar calendario». Es privado: no lo compartas.</p>
          <div className="flex gap-2">
            <input readOnly value={room.exportUrl} onFocus={(e) => e.currentTarget.select()} aria-label="Enlace del calendario" className={`${inputClass} font-mono text-xs`} />
            <button onClick={copy} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-lime-500 px-4 text-xs font-bold text-black hover:bg-lime-400">
              {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copiado" : "Copiar"}
            </button>
          </div>
        </div>

        {/* Importar */}
        <div className="space-y-3 rounded-xl bg-black/30 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-lime-300"><Download size={15} /> Calendarios de otras plataformas</p>
          {room.feeds.length === 0 && <p className="text-xs text-zinc-500">Aún no hay ninguno. Agrega uno abajo.</p>}
          <ul className="space-y-2">
            {room.feeds.map((f) => (
              <li key={f.id} className="rounded-lg border border-white/5 bg-white/5 p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{f.name}</p>
                    <p className="truncate font-mono text-[10px] text-zinc-500" title={f.url}>{f.url}</p>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <button onClick={() => syncFeed(f.id)} disabled={busyId === f.id} aria-label="Sincronizar ahora" title="Sincronizar ahora" className="rounded-lg bg-white/5 p-2 hover:bg-white/10 disabled:opacity-50">
                      {busyId === f.id ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                    </button>
                    <button onClick={() => removeFeed(f)} aria-label="Quitar" title="Quitar" className="rounded-lg bg-white/5 p-2 hover:bg-white/10 hover:text-red-400"><Trash2 size={14} /></button>
                  </div>
                </div>
                <p className={`mt-2 text-[11px] ${f.lastError ? "text-red-400" : "text-zinc-500"}`}>
                  {f.lastError ? `Error: ${f.lastError}` : `${f.events} fechas bloqueadas · sincronizado ${when(f.lastSyncAt)}`}
                </p>
              </li>
            ))}
          </ul>

          <form onSubmit={addFeed} className="space-y-2 border-t border-white/5 pt-3">
            <Label>Añadir calendario</Label>
            <input className={inputClass} placeholder="Nombre (ej. Airbnb)" value={feed.name} onChange={(e) => setFeed({ ...feed, name: e.target.value })} required maxLength={80} />
            <input className={inputClass} placeholder="Enlace iCal (https://…ics)" value={feed.url} onChange={(e) => setFeed({ ...feed, url: e.target.value })} required type="url" inputMode="url" />
            <button disabled={adding} className="inline-flex items-center gap-2 rounded-lg bg-lime-500 px-4 py-2 text-xs font-bold text-black hover:bg-lime-400 disabled:opacity-50">
              {adding ? <Loader2 size={14} className="animate-spin" /> : <CalendarPlus size={14} />} Añadir y sincronizar
            </button>
          </form>
        </div>
      </div>

      {/* Bloqueos manuales */}
      <div className="rounded-xl bg-black/30 p-4">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-lime-300"><Lock size={15} /> Bloquear fechas manualmente</p>
        <form onSubmit={addBlock} className="grid gap-2 sm:grid-cols-[1fr_1fr_2fr_auto]">
          <label className="text-[11px] text-zinc-500">Primera noche<input type="date" className={inputClass} value={block.start} onChange={(e) => setBlock({ ...block, start: e.target.value })} required /></label>
          <label className="text-[11px] text-zinc-500">Día de salida<input type="date" className={inputClass} value={block.end} min={block.start} onChange={(e) => setBlock({ ...block, end: e.target.value })} required /></label>
          <label className="text-[11px] text-zinc-500">Nota (opcional)<input className={inputClass} value={block.summary} onChange={(e) => setBlock({ ...block, summary: e.target.value })} placeholder="Mantenimiento, reserva por teléfono…" maxLength={120} /></label>
          <button className="self-end rounded-lg bg-lime-500 px-4 py-2 text-xs font-bold text-black hover:bg-lime-400">Bloquear</button>
        </form>
        {room.blocks.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {room.blocks.map((b) => (
              <li key={b.id} className="flex items-center gap-2 rounded-full bg-white/5 py-1 pl-3 pr-1 text-xs">
                {day(b.start)} → {day(b.end)}{b.summary && <span className="text-zinc-500">· {b.summary}</span>}
                <button onClick={() => removeBlock(b.id)} aria-label="Quitar bloqueo" className="rounded-full p-1.5 hover:bg-white/10 hover:text-red-400"><Trash2 size={12} /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

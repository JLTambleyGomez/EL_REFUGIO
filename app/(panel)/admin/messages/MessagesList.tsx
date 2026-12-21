"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, MailOpen, Trash2 } from "lucide-react";
import { api } from "../_components/api";
import { useToast } from "../_components/Toaster";

interface Inquiry { id: number; name: string; email: string; message: string; locale: string; read: boolean; createdAt: string }

export default function MessagesList({ initial }: { initial: Inquiry[] }) {
  const router = useRouter();
  const { notify } = useToast();
  const [items, setItems] = useState(initial);

  async function setRead(item: Inquiry, read: boolean) {
    setItems((all) => all.map((i) => (i.id === item.id ? { ...i, read } : i)));
    try {
      await api("/api/admin/inquiries", { method: "PATCH", json: { id: item.id, read } });
      router.refresh();
    } catch (e) {
      setItems((all) => all.map((i) => (i.id === item.id ? { ...i, read: item.read } : i)));
      notify("error", e instanceof Error ? e.message : "No se pudo actualizar");
    }
  }

  async function remove(item: Inquiry) {
    if (!confirm("¿Eliminar este mensaje?")) return;
    try {
      await api("/api/admin/inquiries", { method: "DELETE", json: { id: item.id } });
      setItems((all) => all.filter((i) => i.id !== item.id));
      router.refresh();
    } catch (e) {
      notify("error", e instanceof Error ? e.message : "No se pudo eliminar");
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6 md:p-10">
      <header>
        <h1 className="text-3xl font-bold">Mensajes recibidos</h1>
        <p className="mt-1 text-sm text-zinc-400">Consultas enviadas desde el formulario de contacto del sitio.</p>
      </header>

      {items.length === 0 && <p className="rounded-2xl border border-dashed border-white/10 py-16 text-center text-zinc-500">Aún no hay mensajes.</p>}

      <ul className="space-y-3">
        {items.map((m) => (
          <li key={m.id} className={`rounded-2xl border p-5 ${m.read ? "border-white/10 bg-zinc-900/40" : "border-lime-500/30 bg-lime-500/[0.04]"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{m.name} {!m.read && <span className="ml-2 rounded-full bg-lime-500 px-2 py-0.5 text-[10px] font-bold text-black">NUEVO</span>}</p>
                <a href={`mailto:${m.email}?subject=Re: tu consulta`} className="text-sm text-lime-400 hover:underline">{m.email}</a>
                <p className="mt-0.5 text-[11px] text-zinc-600">{new Date(m.createdAt).toLocaleString("es-CO")} · idioma {m.locale.toUpperCase()}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => setRead(m, !m.read)} title={m.read ? "Marcar como no leído" : "Marcar como leído"} aria-label={m.read ? "Marcar como no leído" : "Marcar como leído"} className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white">
                  {m.read ? <Mail size={16} /> : <MailOpen size={16} />}
                </button>
                <button onClick={() => remove(m)} aria-label="Eliminar" className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-red-400"><Trash2 size={16} /></button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">{m.message}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

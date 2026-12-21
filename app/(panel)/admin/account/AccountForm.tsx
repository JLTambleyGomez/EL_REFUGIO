"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "../_components/api";
import { Label, inputClass } from "../_components/controls";
import { useToast } from "../_components/Toaster";

export default function AccountForm({ email }: { email: string }) {
  const { notify } = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (next !== confirm) return notify("error", "Las contraseñas nuevas no coinciden");
    setSaving(true);
    try {
      await api("/api/admin/account", { method: "PUT", json: { currentPassword: current, newPassword: next } });
      notify("success", "Contraseña actualizada");
      setCurrent(""); setNext(""); setConfirm("");
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "No se pudo cambiar la contraseña");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-8 p-6 md:p-10">
      <header>
        <h1 className="text-3xl font-bold">Mi cuenta</h1>
        <p className="mt-1 text-sm text-zinc-400">Sesión iniciada como <b className="text-white">{email}</b></p>
      </header>

      <form onSubmit={submit} className="space-y-5 rounded-2xl border border-white/10 bg-zinc-900/60 p-6">
        <h2 className="font-bold">Cambiar contraseña</h2>
        <div>
          <Label>Contraseña actual</Label>
          <input type="password" required autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} className={inputClass} />
        </div>
        <div>
          <Label hint="Mínimo 10 caracteres.">Contraseña nueva</Label>
          <input type="password" required minLength={10} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} className={inputClass} />
        </div>
        <div>
          <Label>Repite la contraseña nueva</Label>
          <input type="password" required minLength={10} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputClass} />
        </div>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-lime-500 px-5 py-2.5 text-sm font-bold text-black hover:bg-lime-400 disabled:opacity-50">
          {saving && <Loader2 size={15} className="animate-spin" />} Actualizar contraseña
        </button>
      </form>
    </div>
  );
}

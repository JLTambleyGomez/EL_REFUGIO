"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { TreeDeciduous, Lock, Mail, Loader2 } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await signIn("credentials", { email, password, redirect: false });

    if (!res || res.error) {
      setError("Credenciales incorrectas o demasiados intentos. Inténtalo de nuevo en unos minutos.");
      setLoading(false);
      return;
    }
    // Navegación completa para que el servidor lea la sesión recién creada.
    window.location.assign("/admin");
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-black p-6">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-zinc-900/80 p-10 shadow-2xl backdrop-blur-xl">
        <div className="mb-8 flex flex-col items-center">
          <div className="mb-4 rounded-full bg-lime-500/20 p-4">
            <TreeDeciduous className="h-8 w-8 text-lime-400" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">ECOHOTEL EL REFUGIO</h1>
          <p className="text-sm text-slate-400">Acceso administrativo</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-center text-sm text-red-400">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="email" className="ml-1 text-xs font-bold uppercase tracking-widest text-slate-500">Correo</label>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" aria-hidden="true" />
              <input
                id="email"
                type="email"
                autoComplete="username"
                className="w-full rounded-2xl border border-white/5 bg-black/50 py-3 pl-12 pr-4 text-white transition-all focus:border-lime-500 focus:outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="ml-1 text-xs font-bold uppercase tracking-widest text-slate-500">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" aria-hidden="true" />
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                className="w-full rounded-2xl border border-white/5 bg-black/50 py-3 pl-12 pr-4 text-white transition-all focus:border-lime-500 focus:outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-lime-500 py-4 font-bold text-black transition-all hover:bg-white disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Entrar"}
          </button>
        </form>
      </div>
    </main>
  );
}

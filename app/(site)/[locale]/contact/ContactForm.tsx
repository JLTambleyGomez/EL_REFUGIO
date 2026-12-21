"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

interface Labels {
  name: string;
  email: string;
  message: string;
  button: string;
  sending: string;
  success: string;
  error: string;
}

const field =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-zinc-500 focus:border-primary focus:outline-none";

export default function ContactForm({ locale, labels }: { locale: string; labels: Labels }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
          website: data.get("website"),
          locale,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="flex items-start gap-3 rounded-2xl border border-primary/30 bg-primary/10 p-6 text-primary">
        <CheckCircle2 className="mt-0.5 shrink-0" size={20} />
        <p>{labels.success}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input name="name" type="text" required maxLength={120} autoComplete="name" placeholder={labels.name} aria-label={labels.name} className={field} />
      <input name="email" type="email" required maxLength={200} autoComplete="email" placeholder={labels.email} aria-label={labels.email} className={field} />
      <textarea name="message" required minLength={5} maxLength={4000} rows={4} placeholder={labels.message} aria-label={labels.message} className={field} />
      {/* Campo trampa: los bots lo llenan, las personas no lo ven. */}
      <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {status === "error" && (
        <p role="alert" className="text-sm text-red-400">{labels.error}</p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full rounded-xl bg-secondary py-4 font-bold transition-all hover:brightness-110 disabled:opacity-60"
      >
        {status === "sending" ? labels.sending : labels.button}
      </button>
    </form>
  );
}

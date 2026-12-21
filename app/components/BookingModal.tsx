"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { X, Users, Minus, Plus, ShieldCheck, Loader2, MessageCircle, CalendarDays, CheckCircle2 } from "lucide-react";
import { CmsImage } from "./CmsMedia";
import RangeCalendar from "./RangeCalendar";
import { MAX_NIGHTS, nightsBetween, toDay } from "@/lib/booking/dates";
import { bookingTotal, nightlyRate } from "@/lib/booking/pricing";
import { bookingStrings } from "@/lib/booking/strings";
import type { Locale } from "@/lib/i18n/config";

export interface BookingRoom {
  id: number;
  name: string;
  capacity: number;
  prices: number[];
}

export interface BookingContent {
  title: string;
  subtitle: string;
  platforms: Array<{ id: string; name: string; logo: string; url: string }>;
  directButton: string;
  directHref: string;
  note: string;
}

interface BoldConfig {
  orderId: string;
  amount: number;
  currency: string;
  apiKey: string;
  integritySignature: string;
  redirectionUrl: string | null;
}

declare global {
  interface Window {
    BoldCheckout?: new (config: Record<string, string>) => { open: () => void };
  }
}

const BOLD_SRC = "https://checkout.bold.co/library/boldPaymentButton.js";

function loadBold(): Promise<void> {
  if (window.BoldCheckout) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${BOLD_SRC}"]`);
    const script = existing ?? Object.assign(document.createElement("script"), { src: BOLD_SRC, async: true });
    script.addEventListener("load", () => (window.BoldCheckout ? resolve() : reject(new Error("Bold"))), { once: true });
    script.addEventListener("error", () => reject(new Error("Bold")), { once: true });
    if (!existing) document.head.appendChild(script);
  });
}

const BookingContext = createContext<{ open: (roomId?: number) => void }>({ open: () => {} });
export const useBooking = () => useContext(BookingContext);

const todayColombia = () => toDay(new Date(Date.now() - 5 * 3_600_000));
const dayDate = (iso: string) => new Date(`${iso}T00:00:00.000Z`);

export function BookingProvider({
  content,
  rooms,
  locale,
  children,
}: {
  content: BookingContent;
  rooms: BookingRoom[];
  locale: Locale;
  children: ReactNode;
}) {
  const s = bookingStrings(locale);
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [roomId, setRoomId] = useState<number | null>(rooms[0]?.id ?? null);
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const [guests, setGuests] = useState(2);
  const [busy, setBusy] = useState<Set<string>>(new Set());
  const [calState, setCalState] = useState<"idle" | "loading" | "error">("idle");
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef<{ key: string; at: number; config: BoldConfig } | null>(null);

  const room = rooms.find((r) => r.id === roomId) ?? null;
  const fmt = useMemo(() => new Intl.NumberFormat(locale === "es" ? "es-CO" : locale, { maximumFractionDigits: 0 }), [locale]);
  const money = (n: number) => `$${fmt.format(n)}`;

  const close = useCallback(() => setIsOpen(false), []);

  const open = useCallback(
    (id?: number) => {
      if (id !== undefined && rooms.some((r) => r.id === id)) {
        setRoomId(id);
        setStart(null);
        setEnd(null);
      }
      setStep(1);
      setError(null);
      setIsOpen(true);
    },
    [rooms],
  );

  // Disponibilidad de la habitación elegida.
  useEffect(() => {
    if (!isOpen || roomId === null) return;
    const ctrl = new AbortController();
    setCalState("loading");
    fetch(`/api/availability?roomId=${roomId}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("availability"))))
      .then((d: { busy: string[] }) => {
        setBusy(new Set(d.busy));
        setCalState("idle");
      })
      .catch((e) => e.name !== "AbortError" && setCalState("error"));
    return () => ctrl.abort();
  }, [isOpen, roomId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, close]);

  const pickRoom = (id: number) => {
    const next = rooms.find((r) => r.id === id);
    setRoomId(id);
    setStart(null);
    setEnd(null);
    if (next) setGuests((g) => Math.min(g, next.capacity));
  };

  const nights = start && end ? nightsBetween(dayDate(start), dayDate(end)) : 0;
  const rate = room ? nightlyRate(room.prices, guests) : null;
  const total = room && nights ? bookingTotal(room.prices, guests, nights) : null;
  const bookable = !!room && nightlyRate(room.prices, room.capacity) !== null;
  const showDate = (iso: string) => dayDate(iso).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

  const validContact =
    form.name.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim()) && form.phone.replace(/\D/g, "").length >= 7;

  const errorText = (code: string) =>
    ({ taken: s.taken, rate: s.rate, not_configured: s.notConfigured, price: s.noPrice, dates: s.invalid, contact: s.invalid, invalid: s.invalid, guests: s.invalid })[code] ?? s.server;

  const pay = async () => {
    if (!room || !start || !end || !total || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      // Si ya hay una orden vigente con los mismos datos se reabre en vez de crear otra (evita bloquearse a sí mismo).
      const key = [room.id, start, end, guests, form.email.trim().toLowerCase()].join("|");
      let config = pending.current && pending.current.key === key && Date.now() - pending.current.at < 25 * 60_000 ? pending.current.config : null;

      if (!config) {
        const res = await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ roomId: room.id, start, end, guests, locale, name: form.name, email: form.email, phone: form.phone }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (data.error === "taken") {
            // Refresca el calendario para que la persona vea qué quedó libre.
            setStart(null);
            setEnd(null);
            setStep(1);
            fetch(`/api/availability?roomId=${room.id}`).then((r) => r.json()).then((d) => setBusy(new Set(d.busy))).catch(() => {});
          }
          throw new Error(data.error ?? "server");
        }
        config = data as BoldConfig;
        pending.current = { key, at: Date.now(), config };
      }

      await loadBold();
      const checkout = new window.BoldCheckout!({
        orderId: config.orderId,
        currency: config.currency,
        amount: String(config.amount),
        apiKey: config.apiKey,
        integritySignature: config.integritySignature,
        description: `${room.name} · ${nights} ${nights === 1 ? s.night : s.nights}`.slice(0, 100),
        ...(config.redirectionUrl && { redirectionUrl: config.redirectionUrl }),
        renderMode: "embedded",
        customerData: JSON.stringify({
          email: form.email.trim(),
          fullName: form.name.trim(),
          phone: form.phone.replace(/\D/g, ""),
          // Móvil colombiano de 10 dígitos: Bold necesita el indicativo para precargarlo.
          ...(/^3\d{9}$/.test(form.phone.replace(/\D/g, "")) && { dialCode: "+57" }),
        }),
      });
      checkout.open();
    } catch (e) {
      setError(errorText(e instanceof Error ? e.message : "server"));
    } finally {
      setSubmitting(false);
    }
  };

  const value = useMemo(() => ({ open }), [open]);
  const input = "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 text-white placeholder-zinc-500 outline-none transition focus:border-primary/60";

  return (
    <BookingContext.Provider value={value}>
      {children}
      {isOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-black/90 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={content.title}
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <div className="relative max-h-[96dvh] w-full max-w-3xl overflow-y-auto rounded-t-[2rem] border border-white/10 bg-zinc-900 shadow-2xl sm:rounded-[2.5rem]">
            <button type="button" onClick={close} aria-label={s.close} className="absolute right-5 top-5 z-10 text-zinc-500 transition-colors hover:text-white">
              <X size={24} />
            </button>

            <div className="p-6 sm:p-10">
              <div className="mb-8 text-center">
                <h2 className="mb-1 text-2xl font-bold uppercase tracking-tighter text-white sm:text-3xl">{content.title}</h2>
                <p className="text-sm text-zinc-400">{content.subtitle}</p>
              </div>

              {!room ? (
                <p className="py-10 text-center text-zinc-400">{s.noPrice}</p>
              ) : step === 1 ? (
                <div className="space-y-8">
                  {rooms.length > 1 && (
                    <section>
                      <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-zinc-500">{s.room}</p>
                      <div className="flex flex-wrap gap-2">
                        {rooms.map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => pickRoom(r.id)}
                            aria-pressed={r.id === roomId}
                            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                              r.id === roomId ? "border-primary bg-primary text-black" : "border-white/10 text-zinc-300 hover:border-white/30"
                            }`}
                          >
                            {r.name}
                          </button>
                        ))}
                      </div>
                    </section>
                  )}

                  <section>
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">{s.dates}</p>
                      <p className="flex items-center gap-2 text-xs text-zinc-300">
                        <CalendarDays size={14} className="text-primary" aria-hidden="true" />
                        {start ? showDate(start) : "—"} → {end ? showDate(end) : "—"}
                      </p>
                    </div>
                    {calState === "error" ? (
                      <p className="rounded-xl bg-red-500/10 p-4 text-sm text-red-300">{s.calError}</p>
                    ) : (
                      <div className={calState === "loading" ? "pointer-events-none opacity-50" : ""} aria-busy={calState === "loading"}>
                        <RangeCalendar
                          busy={busy}
                          start={start}
                          end={end}
                          today={todayColombia()}
                          maxNights={MAX_NIGHTS}
                          strings={s}
                          onChange={(a, b) => {
                            setStart(a);
                            setEnd(b);
                          }}
                        />
                      </div>
                    )}
                    {start && !end ? (
                      <p role="status" className="mt-3 flex items-start gap-2 rounded-xl border border-primary/30 bg-primary/10 p-3 text-sm text-white">
                        <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                        <span>{s.checkInReady.replace("{date}", showDate(start))}</span>
                      </p>
                    ) : (
                      <p className="mt-3 text-xs text-zinc-500" role="status">
                        {calState === "loading" ? s.loadingCal : !start ? s.selectDates : s.maxNights.replace("{n}", String(MAX_NIGHTS))}
                      </p>
                    )}
                  </section>

                  <section>
                    <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-zinc-500">{s.guests}</p>
                    <div className="inline-flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
                      <button
                        type="button"
                        onClick={() => setGuests((g) => Math.max(1, g - 1))}
                        disabled={guests <= 1}
                        aria-label="−"
                        className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-30"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="flex min-w-24 items-center justify-center gap-2 text-white">
                        <Users size={16} className="text-primary" aria-hidden="true" />
                        <b className="text-lg">{guests}</b>
                        <span className="text-sm text-zinc-400">{guests === 1 ? s.guest : s.guestsN}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setGuests((g) => Math.min(room.capacity, g + 1))}
                        disabled={guests >= room.capacity}
                        aria-label="+"
                        className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-30"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </section>

                  {!bookable && <p className="rounded-xl bg-amber-500/10 p-4 text-sm text-amber-200">{s.noPrice}</p>}

                  <div className="sticky bottom-0 -mx-6 flex items-center justify-between gap-4 border-t border-white/10 bg-zinc-900/95 px-6 py-4 backdrop-blur sm:-mx-10 sm:px-10">
                    <div>
                      {total ? (
                        <>
                          <p className="text-2xl font-black text-white">{money(total)}</p>
                          <p className="text-xs text-zinc-400">
                            {nights} {nights === 1 ? s.night : s.nights} × {money(rate ?? 0)}
                          </p>
                          {start && end && (
                            <p className="mt-1 text-xs text-zinc-400">
                              {s.checkIn}: {showDate(start)} · {s.checkOut}: {showDate(end)}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="text-sm text-zinc-500">{rate ? `${money(rate)} ${s.perNight}` : ""}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      disabled={!total || !bookable}
                      className="rounded-2xl bg-primary px-8 py-4 text-sm font-black uppercase tracking-[0.15em] text-black shadow-lg shadow-primary/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {s.continue}
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  className="space-y-6"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void pay();
                  }}
                >
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-zinc-500">{s.summary}</p>
                    <p className="text-lg font-bold text-white">{room.name}</p>
                    <p className="mt-1 text-sm text-zinc-300">
                      {start && showDate(start)} → {end && showDate(end)} · {nights} {nights === 1 ? s.night : s.nights} · {guests} {guests === 1 ? s.guest : s.guestsN}
                    </p>
                    <p className="mt-3 text-2xl font-black text-primary">{total ? money(total) : ""} <span className="text-xs font-bold text-zinc-500">COP</span></p>
                  </div>

                  <div className="space-y-3">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">{s.yourData}</p>
                    <input className={input} autoComplete="name" placeholder={s.name} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={120} />
                    <input className={input} type="email" autoComplete="email" inputMode="email" placeholder={s.email} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required maxLength={200} />
                    <input className={input} type="tel" autoComplete="tel" inputMode="tel" placeholder={s.phone} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required maxLength={30} />
                  </div>

                  {error && (
                    <p role="alert" className="rounded-xl bg-red-500/10 p-4 text-sm text-red-300">
                      {error}
                    </p>
                  )}

                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => setStep(1)} className="rounded-2xl border border-white/10 px-6 py-4 text-sm font-bold uppercase tracking-widest text-zinc-300 transition hover:border-white/30">
                      {s.back}
                    </button>
                    <button
                      type="submit"
                      disabled={!validContact || submitting}
                      className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-sm font-black uppercase tracking-[0.15em] text-black shadow-lg shadow-primary/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {submitting ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <ShieldCheck size={18} aria-hidden="true" />}
                      {submitting ? s.paying : `${s.pay} ${total ? money(total) : ""}`}
                    </button>
                  </div>
                  <p className="text-center text-xs text-zinc-500">{s.secure}</p>
                  <p className="text-center text-xs text-zinc-600">{s.holdNote}</p>
                </form>
              )}

              {(content.platforms.length > 0 || content.directHref) && (
                <div className="mt-10 border-t border-white/10 pt-6">
                  {content.platforms.length > 0 && (
                    <div className="mb-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">{s.alsoOn}</span>
                      {content.platforms.map((p) => (
                        <a key={p.id} href={p.url} target="_blank" rel="noopener noreferrer" className="group flex items-center" aria-label={p.name} title={p.name}>
                          {p.logo ? (
                            <span className="relative block h-6 w-20 opacity-50 grayscale transition group-hover:opacity-100 group-hover:grayscale-0">
                              <CmsImage src={p.logo} alt={p.name} className="object-contain" sizes="80px" />
                            </span>
                          ) : (
                            <span className="text-xs font-bold text-zinc-500 group-hover:text-primary">{p.name}</span>
                          )}
                        </a>
                      ))}
                    </div>
                  )}
                  {content.directHref && (
                    <a
                      href={content.directHref}
                      target={/^https?:/.test(content.directHref) ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 text-sm text-zinc-400 transition hover:text-white"
                    >
                      <MessageCircle size={16} aria-hidden="true" />
                      {s.whatsapp} <span className="font-semibold underline underline-offset-4">{content.directButton}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </BookingContext.Provider>
  );
}

/** Botón que abre la ventana de reservas. Con `roomId` la abre con esa habitación elegida. */
export function BookButton({ className = "", children, roomId }: { className?: string; children: ReactNode; roomId?: number }) {
  const { open } = useBooking();
  return (
    <button type="button" onClick={() => open(roomId)} className={className}>
      {children}
    </button>
  );
}

"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, toDay } from "@/lib/booking/dates";
import type { BookingStrings } from "@/lib/booking/strings";

interface Props {
  busy: Set<string>;
  start: string | null;
  end: string | null;
  today: string;
  maxNights: number;
  strings: BookingStrings;
  onChange: (start: string | null, end: string | null) => void;
}

const dayDate = (iso: string) => new Date(`${iso}T00:00:00.000Z`);
const shiftDay = (iso: string, n: number) => toDay(addDays(dayDate(iso), n));

function monthCells(year: number, month: number) {
  const first = new Date(Date.UTC(year, month, 1));
  const lead = (first.getUTCDay() + 6) % 7; // semana desde lunes
  const total = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: Array<string | null> = Array(lead).fill(null);
  for (let d = 1; d <= total; d++) cells.push(toDay(new Date(Date.UTC(year, month, d))));
  return cells;
}

export default function RangeCalendar({ busy, start, end, today, maxNights, strings: s, onChange }: Props) {
  const [view, setView] = useState(() => {
    const d = dayDate(today);
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() };
  });
  const [hover, setHover] = useState<string | null>(null);

  const sortedBusy = useMemo(() => [...busy].sort(), [busy]);

  // Con la entrada elegida, la salida puede ser cualquier día hasta (e incluyendo) la primera noche ocupada.
  const lastCheckOut = useMemo(() => {
    if (!start || end) return null;
    const firstBusy = sortedBusy.find((b) => b >= start);
    const cap = shiftDay(start, maxNights);
    return firstBusy && firstBusy < cap ? firstBusy : cap;
  }, [start, end, sortedBusy, maxNights]);

  const pick = (day: string) => {
    if (!start || end) {
      if (!busy.has(day)) onChange(day, null);
      return;
    }
    if (day > start && lastCheckOut && day <= lastCheckOut) return onChange(start, day);
    if (!busy.has(day)) onChange(day, null);
  };

  const shiftMonth = (delta: number) =>
    setView(({ y, m }) => {
      const d = new Date(Date.UTC(y, m + delta, 1));
      return { y: d.getUTCFullYear(), m: d.getUTCMonth() };
    });

  const second = new Date(Date.UTC(view.y, view.m + 1, 1));
  const months = [
    { y: view.y, m: view.m },
    { y: second.getUTCFullYear(), m: second.getUTCMonth() },
  ];
  const canGoBack = view.y > dayDate(today).getUTCFullYear() || view.m > dayDate(today).getUTCMonth();

  const rangeEnd = end ?? (start && hover && lastCheckOut && hover > start && hover <= lastCheckOut ? hover : null);

  return (
    <div>
      <div className="grid gap-8 md:grid-cols-2">
        {months.map(({ y, m }, idx) => (
          <div key={`${y}-${m}`} className={idx === 1 ? "hidden md:block" : ""}>
            <div className="mb-3 flex items-center justify-between">
              {idx === 0 ? (
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  disabled={!canGoBack}
                  aria-label={s.prev}
                  className="grid h-9 w-9 place-items-center rounded-full text-zinc-300 transition hover:bg-white/10 disabled:opacity-20"
                >
                  <ChevronLeft size={18} />
                </button>
              ) : (
                <span className="h-9 w-9" />
              )}
              <p className="text-sm font-bold uppercase tracking-widest text-white">
                {s.months[m]} {y}
              </p>
              {/* En móvil se ve un solo mes (el primero); en escritorio, dos (el siguiente va en el segundo). */}
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label={s.next}
                className={`h-9 w-9 place-items-center rounded-full text-zinc-300 transition hover:bg-white/10 ${idx === 0 ? "grid md:hidden" : "grid"}`}
              >
                <ChevronRight size={18} />
              </button>
              {idx === 0 && <span className="hidden h-9 w-9 md:block" />}
            </div>

            <div className="grid grid-cols-7 text-center text-[10px] font-bold uppercase text-zinc-500">
              {s.days.map((d, i) => (
                <span key={i} className="py-1">{d}</span>
              ))}
            </div>

            <div className="grid grid-cols-7">
              {monthCells(y, m).map((day, i) => {
                if (!day) return <span key={`e${i}`} />;
                const past = day < today;
                const isBusy = busy.has(day);
                const asCheckOut = !!lastCheckOut && start !== null && day > start && day <= lastCheckOut;
                const disabled = past || (isBusy && !asCheckOut) || (!!start && !end && day < start && isBusy);
                const isStart = day === start;
                const isEnd = day === end;
                const inRange = !!start && !!rangeEnd && day > start && day < rangeEnd;
                const isPreviewEnd = !end && day === rangeEnd;

                const base = "relative m-px aspect-square rounded-lg text-sm transition";
                const tone =
                  isStart || isEnd
                    ? "bg-primary font-black text-black"
                    : isPreviewEnd
                      ? "bg-primary/40 font-bold text-white"
                      : inRange
                        ? "bg-primary/15 text-white"
                        : disabled
                          ? isBusy && !past
                            ? "cursor-not-allowed text-zinc-600 line-through decoration-zinc-600"
                            : "cursor-not-allowed text-zinc-700"
                          : "text-zinc-200 hover:bg-white/10";

                return (
                  <button
                    key={day}
                    type="button"
                    disabled={disabled}
                    onClick={() => pick(day)}
                    onMouseEnter={() => setHover(day)}
                    onMouseLeave={() => setHover(null)}
                    aria-label={`${day}${isBusy ? ` – ${s.unavailable}` : ""}`}
                    aria-pressed={isStart || isEnd}
                    className={`${base} ${tone}`}
                  >
                    {Number(day.slice(8))}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-4 text-[11px] text-zinc-500">
        <span className="flex items-center gap-1.5"><i className="inline-block h-3 w-3 rounded bg-primary" />{s.checkIn} / {s.checkOut}</span>
        <span className="flex items-center gap-1.5"><i className="inline-block h-3 w-3 rounded bg-zinc-800" />{s.legend}</span>
      </div>
    </div>
  );
}

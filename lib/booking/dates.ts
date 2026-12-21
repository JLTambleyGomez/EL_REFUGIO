/**
 * Fechas de calendario sin hora. Se manejan como texto "YYYY-MM-DD" y se guardan en la base
 * como medianoche UTC, así no hay corrimientos por zona horaria.
 */

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

export const MAX_NIGHTS = 30;

export function parseDay(value: unknown): Date | null {
  if (typeof value !== "string" || !ISO_RE.test(value)) return null;
  const d = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) || toDay(d) !== value ? null : d;
}

export const toDay = (d: Date) => d.toISOString().slice(0, 10);

export const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY_MS);

export const nightsBetween = (start: Date, end: Date) => Math.round((end.getTime() - start.getTime()) / DAY_MS);

/** Hoy en Colombia (UTC-5, sin horario de verano), como medianoche UTC. */
export function todayColombia(): Date {
  const local = new Date(Date.now() - 5 * 3_600_000);
  return new Date(`${toDay(local)}T00:00:00.000Z`);
}

/** Noches [start, end) como lista de "YYYY-MM-DD". */
export function nightsList(start: Date, end: Date): string[] {
  const out: string[] = [];
  for (let d = start; d < end; d = addDays(d, 1)) out.push(toDay(d));
  return out;
}

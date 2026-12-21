import dns from "node:dns/promises";
import net from "node:net";
import ICAL from "ical.js";
import { prisma } from "@/lib/prisma";
import { addDays, parseDay, toDay } from "./dates";

const MAX_BYTES = 2_000_000;
const TIMEOUT_MS = 8_000;
const MAX_REDIRECTS = 3;
/** Un calendario importado se vuelve a leer si tiene más de estos minutos. */
export const STALE_MINUTES = 15;

// ── Exportar ────────────────────────────────────────────────────────────────

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const ymd = (d: Date) => toDay(d).replace(/-/g, "");

export function buildIcs(calName: string, ranges: Array<{ uid: string; start: Date; end: Date; summary: string }>, host: string) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Ecohotel El Refugio//Disponibilidad//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(calName)}`,
  ];
  for (const r of ranges) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${r.uid}@${host}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(r.start)}`,
      `DTEND;VALUE=DATE:${ymd(r.end)}`,
      `SUMMARY:${esc(r.summary)}`,
      "TRANSP:OPAQUE",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}

// ── Importar ────────────────────────────────────────────────────────────────

export interface ParsedEvent {
  uid: string | null;
  start: Date;
  end: Date;
  summary: string | null;
}

export function parseIcs(text: string): ParsedEvent[] {
  let root: ICAL.Component;
  try {
    root = new ICAL.Component(ICAL.parse(text));
  } catch {
    throw new Error("El enlace no devuelve un calendario iCal válido");
  }
  if (root.name !== "vcalendar") throw new Error("El enlace no devuelve un calendario iCal válido");

  const out: ParsedEvent[] = [];
  for (const vevent of root.getAllSubcomponents("vevent")) {
    const ev = new ICAL.Event(vevent);
    if (!ev.startDate) continue;
    if (String(vevent.getFirstPropertyValue("status") ?? "").toUpperCase() === "CANCELLED") continue;
    const start = parseDay(ev.startDate.toString().slice(0, 10));
    let end = ev.endDate ? parseDay(ev.endDate.toString().slice(0, 10)) : null;
    if (!start) continue;
    if (!end || end <= start) end = addDays(start, 1);
    out.push({ uid: ev.uid || null, start, end, summary: ev.summary ? String(ev.summary).slice(0, 200) : null });
  }
  return out;
}

const isPrivateIp = (ip: string) => {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
  }
  const v6 = ip.toLowerCase();
  return v6 === "::1" || v6 === "::" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80") || v6.startsWith("::ffff:127.") || v6.startsWith("::ffff:10.") || v6.startsWith("::ffff:192.168.");
};

/** Solo http(s) hacia servidores públicos: el panel no debe poder usarse para sondear la red interna. */
async function assertPublicUrl(raw: string) {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("La URL del calendario no es válida");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("La URL debe empezar por https://");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true }).catch(() => []);
  if (addrs.length === 0) throw new Error("No se encontró el servidor del calendario");
  if (addrs.some((a) => isPrivateIp(a.address))) throw new Error("La URL del calendario no es pública");
  return url;
}

/** Normaliza webcal:// a https:// y valida el enlace. */
export const normalizeFeedUrl = (raw: string) => raw.trim().replace(/^webcals?:\/\//i, "https://");

export async function fetchIcs(rawUrl: string): Promise<string> {
  let url = await assertPublicUrl(normalizeFeedUrl(rawUrl));
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { Accept: "text/calendar, text/plain, */*", "User-Agent": "ElRefugio-CalendarSync/1.0" },
      cache: "no-store",
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      url = await assertPublicUrl(new URL(res.headers.get("location")!, url).toString());
      continue;
    }
    if (!res.ok) throw new Error(`El calendario respondió con error ${res.status}`);
    const text = await res.text();
    if (text.length > MAX_BYTES) throw new Error("El calendario es demasiado grande");
    return text;
  }
  throw new Error("Demasiadas redirecciones");
}

/** Descarga un calendario externo y reemplaza sus bloqueos. Guarda el resultado (o el error) en el calendario. */
export async function syncFeed(feedId: number): Promise<{ ok: boolean; count: number; error?: string }> {
  const feed = await prisma.calendarFeed.findUnique({ where: { id: feedId } });
  if (!feed) return { ok: false, count: 0, error: "Calendario no encontrado" };

  try {
    const events = parseIcs(await fetchIcs(feed.url));
    const yesterday = addDays(new Date(`${toDay(new Date())}T00:00:00.000Z`), -1);
    const future = events.filter((e) => e.end > yesterday);

    await prisma.$transaction([
      prisma.calendarBlock.deleteMany({ where: { feedId: feed.id } }),
      prisma.calendarBlock.createMany({
        data: future.map((e) => ({ roomId: feed.roomId, feedId: feed.id, uid: e.uid, startDate: e.start, endDate: e.end, summary: e.summary })),
      }),
      prisma.calendarFeed.update({ where: { id: feed.id }, data: { lastSyncAt: new Date(), lastError: null } }),
    ]);
    return { ok: true, count: future.length };
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo leer el calendario";
    // Se conservan los bloqueos anteriores: un fallo temporal no debe liberar fechas ocupadas.
    await prisma.calendarFeed.update({ where: { id: feed.id }, data: { lastSyncAt: new Date(), lastError: message.slice(0, 300) } }).catch(() => {});
    return { ok: false, count: 0, error: message };
  }
}

/** Sincroniza los calendarios de una habitación (o todos) que llevan más de STALE_MINUTES sin actualizarse. */
export async function syncStaleFeeds(roomId?: number, force = false) {
  const cutoff = new Date(Date.now() - STALE_MINUTES * 60_000);
  const feeds = await prisma.calendarFeed.findMany({
    where: { ...(roomId !== undefined && { roomId }), ...(!force && { OR: [{ lastSyncAt: null }, { lastSyncAt: { lt: cutoff } }] }) },
    select: { id: true },
  });
  return Promise.all(feeds.map((f) => syncFeed(f.id)));
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cleanText } from "@/lib/api";
import { isLocale } from "@/lib/i18n/config";
import { siteUrl } from "@/lib/seo";
import { hasConflict } from "@/lib/booking/availability";
import { MAX_NIGHTS, nightsBetween, parseDay, todayColombia } from "@/lib/booking/dates";
import { bookingTotal } from "@/lib/booking/pricing";
import { integritySignature, isBoldLive, newOrderId } from "@/lib/booking/payments";

export const dynamic = "force-dynamic";

// Freno por IP: cada reserva pendiente retiene fechas, así que se limita para evitar bloqueos masivos (por instancia).
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 6;

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_HITS;
}

// Bold exige https en producción; en pruebas acepta localhost para poder volver a la página de resultado.
const isAllowedRedirection = (url: string) => {
  try {
    const u = new URL(url);
    if (u.protocol === "https:" && u.hostname !== "localhost" && !/^(127\.|10\.|192\.168\.)/.test(u.hostname)) return true;
    return !isBoldLive() && u.protocol === "http:" && u.hostname === "localhost";
  } catch {
    return false;
  }
};

const EMAIL_RE =/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Crea una reserva PENDING (retiene las fechas 30 min) y devuelve lo necesario para abrir el pago de Bold.
 * Precio, noches y huéspedes se calculan aquí, nunca se confía en el navegador.
 */
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return NextResponse.json({ error: "rate" }, { status: 429 });

  const apiKey = process.env.BOLD_API_KEY;
  const secret = process.env.BOLD_SECRET_KEY;
  if (!apiKey || !secret) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const roomId = Number(body.roomId);
  const start = parseDay(body.start);
  const end = parseDay(body.end);
  const guests = Number(body.guests);
  const name = cleanText(body.name, 120);
  const email = cleanText(body.email, 200).toLowerCase();
  const phone = cleanText(body.phone, 30);
  const locale = isLocale(body.locale as string) ? (body.locale as string) : "es";

  if (!Number.isInteger(roomId) || !start || !end || !Number.isInteger(guests) || guests < 1) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  if (name.length < 2 || !EMAIL_RE.test(email) || phone.replace(/\D/g, "").length < 7) {
    return NextResponse.json({ error: "contact" }, { status: 400 });
  }
  const nights = nightsBetween(start, end);
  if (nights < 1 || nights > MAX_NIGHTS || start < todayColombia()) {
    return NextResponse.json({ error: "dates" }, { status: 400 });
  }

  const room = await prisma.room.findUnique({ where: { id: roomId } });
  if (!room || !room.active) return NextResponse.json({ error: "room" }, { status: 404 });
  if (guests > room.capacity) return NextResponse.json({ error: "guests" }, { status: 400 });

  const amount = bookingTotal(room.prices, guests, nights);
  if (amount === null) return NextResponse.json({ error: "price" }, { status: 422 });

  const orderId = newOrderId();
  try {
    await prisma.$transaction(async (tx) => {
      // Candado por habitación: dos personas reservando las mismas fechas se atienden una tras otra.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(7301, ${roomId})`;
      if (await hasConflict(tx, roomId, start, end)) throw new Error("TAKEN");
      await tx.booking.create({
        data: { orderId, cabanaId: roomId, userEmail: email, userName: name, phone, guests, startDate: start, endDate: end, totalAmount: amount },
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === "TAKEN") return NextResponse.json({ error: "taken" }, { status: 409 });
    console.error("POST /api/bookings", error);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }

  return NextResponse.json(
    {
      orderId,
      amount,
      currency: "COP",
      apiKey,
      integritySignature: integritySignature(orderId, amount, "COP", secret),
      // En producción debe ser https pública; en pruebas locales se permite http://localhost.
      redirectionUrl: isAllowedRedirection(siteUrl) ? `${siteUrl}/${locale}/booking/result` : null,
      live: isBoldLive(),
    },
    { status: 201 },
  );
}

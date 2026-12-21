import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cleanText } from "@/lib/api";
import { isLocale } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

// Freno por IP: 5 mensajes cada 10 minutos (por instancia).
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_HITS;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return NextResponse.json({ error: "Demasiados intentos, espera unos minutos" }, { status: 429 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "JSON inválido" }, { status: 400 });

  // Campo trampa para bots: un humano nunca lo llena. Se responde OK sin guardar nada.
  if (typeof body.website === "string" && body.website.trim() !== "") return NextResponse.json({ ok: true });

  const name = cleanText(body.name, 120);
  const email = cleanText(body.email, 200).toLowerCase();
  const message = cleanText(body.message, 4000);
  const locale = isLocale(body.locale as string) ? (body.locale as string) : "es";

  if (!name || !EMAIL_RE.test(email) || message.length < 5) {
    return NextResponse.json({ error: "Revisa nombre, correo y mensaje" }, { status: 400 });
  }

  try {
    await prisma.inquiry.create({ data: { name, email, message, locale } });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("POST /api/contact", error);
    return NextResponse.json({ error: "No se pudo enviar el mensaje" }, { status: 500 });
  }
}

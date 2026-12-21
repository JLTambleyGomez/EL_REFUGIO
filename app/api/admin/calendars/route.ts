import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { cleanText } from "@/lib/api";
import { normalizeFeedUrl, syncFeed } from "@/lib/booking/ical";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Agrega un calendario externo (nombre + URL iCal) a una habitación y lo sincroniza de inmediato. */
export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const name = cleanText(body?.name, 80);
  const url = normalizeFeedUrl(cleanText(body?.url, 1000));
  const roomId = Number(body?.roomId);

  if (!name) return NextResponse.json({ error: "Escribe un nombre para el calendario" }, { status: 400 });
  if (!/^https?:\/\/[^\s]+$/i.test(url)) return NextResponse.json({ error: "Pega el enlace iCal (.ics) completo" }, { status: 400 });
  if (!Number.isInteger(roomId) || !(await prisma.room.findUnique({ where: { id: roomId }, select: { id: true } }))) {
    return NextResponse.json({ error: "Elige una habitación" }, { status: 400 });
  }

  const feed = await prisma.calendarFeed.create({ data: { name, url, roomId } });
  const result = await syncFeed(feed.id);
  const saved = await prisma.calendarFeed.findUniqueOrThrow({ where: { id: feed.id } });
  return NextResponse.json({ feed: saved, sync: result }, { status: 201 });
}

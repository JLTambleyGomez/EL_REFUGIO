import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { cleanText } from "@/lib/api";
import { nightsBetween, parseDay } from "@/lib/booking/dates";

export const dynamic = "force-dynamic";

/** Bloqueo manual de fechas (mantenimiento, reserva por teléfono…). Se exporta en el calendario .ics de la habitación. */
export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const roomId = Number(body?.roomId);
  const start = parseDay(body?.start);
  const end = parseDay(body?.end);
  const summary = cleanText(body?.summary, 120) || "No disponible";

  if (!Number.isInteger(roomId) || !start || !end || nightsBetween(start, end) < 1) {
    return NextResponse.json({ error: "Elige habitación y un rango de fechas válido (la salida es después de la entrada)" }, { status: 400 });
  }
  if (!(await prisma.room.findUnique({ where: { id: roomId }, select: { id: true } }))) {
    return NextResponse.json({ error: "Habitación no encontrada" }, { status: 404 });
  }

  const block = await prisma.calendarBlock.create({ data: { roomId, startDate: start, endDate: end, summary } });
  return NextResponse.json({ block }, { status: 201 });
}

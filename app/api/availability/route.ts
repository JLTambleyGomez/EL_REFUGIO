import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { busyNights } from "@/lib/booking/availability";
import { addDays, todayColombia } from "@/lib/booking/dates";
import { syncStaleFeeds } from "@/lib/booking/ical";

export const dynamic = "force-dynamic";

const RANGE_DAYS = 400;

/** Noches ocupadas de una habitación para los próximos ~13 meses. Antes de responder refresca calendarios externos desactualizados. */
export async function GET(req: NextRequest) {
  const roomId = Number(req.nextUrl.searchParams.get("roomId"));
  if (!Number.isInteger(roomId)) return NextResponse.json({ error: "invalid" }, { status: 400 });

  try {
    const room = await prisma.room.findUnique({ where: { id: roomId }, select: { active: true } });
    if (!room?.active) return NextResponse.json({ error: "room" }, { status: 404 });

    // Un calendario externo caído no debe impedir reservar: se usan los bloqueos ya guardados.
    await syncStaleFeeds(roomId).catch((e) => console.error("syncStaleFeeds", e));

    const from = todayColombia();
    const busy = await busyNights(roomId, from, addDays(from, RANGE_DAYS));
    return NextResponse.json({ busy }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("GET /api/availability", error);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}

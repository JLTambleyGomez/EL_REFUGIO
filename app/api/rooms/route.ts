import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession, requireAdmin } from "@/lib/auth";
import { revalidateSite } from "@/lib/api";
import { parseRoomBody } from "@/lib/validators";

export const dynamic = "force-dynamic";

// GET: público devuelve solo habitaciones activas. Con ?all=1 y sesión de admin devuelve todas.
export async function GET(req: NextRequest) {
  try {
    const wantsAll = req.nextUrl.searchParams.get("all") === "1" && !!(await getAdminSession());
    const rooms = await prisma.room.findMany({
      where: wantsAll ? undefined : { active: true },
      orderBy: { id: "asc" },
      include: { services: true },
    });
    return NextResponse.json(rooms);
  } catch (error) {
    console.error("GET /api/rooms", error);
    return NextResponse.json({ error: "No se pudieron cargar las habitaciones" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "JSON inválido" }, { status: 400 });

  const parsed = parseRoomBody(body);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const room = await prisma.room.create({
      data: { ...parsed.data, services: { connect: parsed.serviceIds.map((id) => ({ id })) } },
      include: { services: true },
    });
    revalidateSite();
    return NextResponse.json(room, { status: 201 });
  } catch (error) {
    console.error("POST /api/rooms", error);
    return NextResponse.json({ error: "No se pudo crear la habitación" }, { status: 500 });
  }
}

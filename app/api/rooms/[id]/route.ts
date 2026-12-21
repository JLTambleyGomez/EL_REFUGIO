import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidateSite, toInt } from "@/lib/api";
import { parseRoomBody } from "@/lib/validators";
import { deleteManyByUrl } from "@/lib/cloudinary/cloudinaryService";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

const parseId = async (ctx: Ctx) => toInt((await ctx.params).id, 0);

export async function GET(_: NextRequest, ctx: Ctx) {
  const id = await parseId(ctx);
  const room = await prisma.room.findUnique({ where: { id }, include: { services: true } });
  if (!room || !room.active) {
    // Solo un admin puede ver habitaciones ocultas.
    const denied = await requireAdmin();
    if (denied || !room) return NextResponse.json({ error: "Habitación no encontrada" }, { status: 404 });
  }
  return NextResponse.json(room);
}

export async function PUT(req: NextRequest, ctx: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const id = await parseId(ctx);
  const existing = await prisma.room.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Habitación no encontrada" }, { status: 404 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "JSON inválido" }, { status: 400 });

  const parsed = parseRoomBody(body);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const updated = await prisma.room.update({
      where: { id },
      data: { ...parsed.data, services: { set: parsed.serviceIds.map((sid) => ({ id: sid })) } },
      include: { services: true },
    });
    // Limpia de Cloudinary las fotos que el admin quitó.
    const removed = existing.images.filter((url) => !parsed.data.images.includes(url));
    if (removed.length) await deleteManyByUrl(removed);
    revalidateSite();
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/rooms/[id]", error);
    return NextResponse.json({ error: "No se pudo actualizar la habitación" }, { status: 500 });
  }
}

// PATCH: solo visibilidad.
export async function PATCH(req: NextRequest, ctx: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const id = await parseId(ctx);
  const { active } = (await req.json().catch(() => ({}))) as { active?: unknown };
  if (typeof active !== "boolean") return NextResponse.json({ error: "«active» debe ser booleano" }, { status: 400 });

  try {
    const updated = await prisma.room.update({ where: { id }, data: { active } });
    revalidateSite();
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Habitación no encontrada" }, { status: 404 });
  }
}

export async function DELETE(_: NextRequest, ctx: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const id = await parseId(ctx);
  const room = await prisma.room.findUnique({ where: { id } });
  if (!room) return NextResponse.json({ error: "Habitación no encontrada" }, { status: 404 });

  try {
    await prisma.room.delete({ where: { id } });
    await deleteManyByUrl(room.images);
    revalidateSite();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/rooms/[id]", error);
    return NextResponse.json({ error: "No se pudo eliminar la habitación" }, { status: 500 });
  }
}

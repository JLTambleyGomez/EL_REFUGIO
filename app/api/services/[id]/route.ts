import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { revalidateSite, toInt } from "@/lib/api";
import { parseServiceBody, uniqueSlug } from "@/lib/validators";
import { deleteByUrl } from "@/lib/cloudinary/cloudinaryService";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

const parseId = async (ctx: Ctx) => toInt((await ctx.params).id, 0);

export async function PUT(req: NextRequest, ctx: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const id = await parseId(ctx);
  const existing = await prisma.service.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Servicio no encontrado" }, { status: 404 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "JSON inválido" }, { status: 400 });

  const parsed = parseServiceBody(body);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const updated = await prisma.service.update({
      where: { id },
      data: {
        ...parsed.data,
        // El slug solo cambia si cambia el nombre, para no romper enlaces existentes.
        slug: parsed.data.name !== existing.name ? await uniqueSlug(parsed.data.name, id) : existing.slug,
        cabanas: { set: parsed.roomIds.map((rid) => ({ id: rid })) },
      },
    });
    if (existing.images && existing.images !== parsed.data.images) await deleteByUrl(existing.images);
    revalidateSite();
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/services/[id]", error);
    return NextResponse.json({ error: "No se pudo actualizar el servicio" }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, ctx: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const id = await parseId(ctx);
  const service = await prisma.service.findUnique({ where: { id } });
  if (!service) return NextResponse.json({ error: "Servicio no encontrado" }, { status: 404 });

  try {
    await prisma.service.delete({ where: { id } });
    await deleteByUrl(service.images);
    revalidateSite();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/services/[id]", error);
    return NextResponse.json({ error: "No se pudo eliminar el servicio" }, { status: 500 });
  }
}

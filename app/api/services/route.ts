import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession, requireAdmin } from "@/lib/auth";
import { revalidateSite } from "@/lib/api";
import { parseServiceBody, uniqueSlug } from "@/lib/validators";

export const dynamic = "force-dynamic";

// Público: devuelve solo lo que el sitio muestra. La descripción puede traer datos internos
// (p. ej. la clave del WiFi), así que solo la ve un administrador.
export async function GET() {
  try {
    const isAdmin = !!(await getAdminSession());
    const services = await prisma.service.findMany({ include: { cabanas: { select: { id: true } } }, orderBy: { id: "asc" } });
    return NextResponse.json(
      isAdmin
        ? services
        : services.map((s) => ({ id: s.id, name: s.name, slug: s.slug, price: s.price, images: s.images, extra: s.extra })),
    );
  } catch (error) {
    console.error("GET /api/services", error);
    return NextResponse.json({ error: "No se pudieron cargar los servicios" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "JSON inválido" }, { status: 400 });

  const parsed = parseServiceBody(body);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const service = await prisma.service.create({
      data: {
        ...parsed.data,
        slug: await uniqueSlug(parsed.data.name),
        cabanas: { connect: parsed.roomIds.map((id) => ({ id })) },
      },
    });
    revalidateSite();
    return NextResponse.json(service, { status: 201 });
  } catch (error) {
    console.error("POST /api/services", error);
    return NextResponse.json({ error: "No se pudo crear el servicio" }, { status: 500 });
  }
}

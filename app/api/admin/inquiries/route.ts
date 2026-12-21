import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { toInt } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const inquiries = await prisma.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  return NextResponse.json(inquiries);
}

// PATCH { id, read }: marcar leído / no leído.
export async function PATCH(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id, read } = (await req.json().catch(() => ({}))) as { id?: unknown; read?: unknown };
  if (typeof read !== "boolean") return NextResponse.json({ error: "«read» debe ser booleano" }, { status: 400 });
  try {
    await prisma.inquiry.update({ where: { id: toInt(id, 0) }, data: { read } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Mensaje no encontrado" }, { status: 404 });
  }
}

// DELETE { id }
export async function DELETE(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = (await req.json().catch(() => ({}))) as { id?: unknown };
  try {
    await prisma.inquiry.delete({ where: { id: toInt(id, 0) } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Mensaje no encontrado" }, { status: 404 });
  }
}

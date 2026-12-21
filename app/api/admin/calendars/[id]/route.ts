import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { syncFeed } from "@/lib/booking/ical";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

type Ctx = { params: Promise<{ id: string }> };

/** Sincroniza un calendario ahora. */
export async function POST(_req: Request, ctx: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Id inválido" }, { status: 400 });

  const result = await syncFeed(id);
  const feed = await prisma.calendarFeed.findUnique({ where: { id } });
  return NextResponse.json({ feed, sync: result });
}

/** Quita un calendario y sus fechas bloqueadas. */
export async function DELETE(_req: Request, ctx: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Id inválido" }, { status: 400 });

  await prisma.calendarFeed.deleteMany({ where: { id } });
  return NextResponse.json({ ok: true });
}

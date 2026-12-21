import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getRawEntries } from "@/lib/cms/content";
import { validateEntry } from "@/lib/cms/validate";
import { revalidateSite } from "@/lib/api";
import { CMS_TAG } from "@/lib/cms/content";
import type { Prisma } from "@/lib/generated/prisma/client";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    return NextResponse.json({ entries: await getRawEntries() });
  } catch (error) {
    console.error("GET /api/admin/content", error);
    return NextResponse.json({ error: "No se pudo leer el contenido" }, { status: 500 });
  }
}

/**
 * Guarda varias entradas. Body: { entries: { [clave]: valor | null } }.
 * `null` restablece el campo a su valor original.
 */
export async function PUT(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const entries = (body as { entries?: Record<string, unknown> } | null)?.entries;
  if (!entries || typeof entries !== "object" || Array.isArray(entries)) {
    return NextResponse.json({ error: "Falta «entries»" }, { status: 400 });
  }
  const keys = Object.keys(entries);
  if (keys.length === 0 || keys.length > 400) {
    return NextResponse.json({ error: "Cantidad de entradas inválida" }, { status: 400 });
  }

  const toSave: Array<{ key: string; value: Prisma.InputJsonValue }> = [];
  const toReset: string[] = [];
  for (const key of keys) {
    const raw = entries[key];
    if (raw === null) {
      toReset.push(key);
      continue;
    }
    const checked = validateEntry(key, raw);
    if (!checked.ok) return NextResponse.json({ error: checked.error }, { status: 400 });
    toSave.push({ key, value: checked.value as Prisma.InputJsonValue });
  }

  try {
    await prisma.$transaction([
      ...toSave.map((e) =>
        prisma.contentEntry.upsert({ where: { key: e.key }, create: e, update: { value: e.value } }),
      ),
      ...(toReset.length ? [prisma.contentEntry.deleteMany({ where: { key: { in: toReset } } })] : []),
    ]);
    revalidateSite([CMS_TAG]);
    return NextResponse.json({ saved: toSave.length, reset: toReset.length });
  } catch (error) {
    console.error("PUT /api/admin/content", error);
    return NextResponse.json({ error: "No se pudo guardar" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { syncStaleFeeds } from "@/lib/booking/ical";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Tarea programada (Vercel Cron envía `Authorization: Bearer $CRON_SECRET`). Refresca todos los calendarios importados. */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const given = req.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const ok = !!secret && given.length === expected.length && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected));
  if (!ok) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const results = await syncStaleFeeds(undefined, true);
  return NextResponse.json({ synced: results.length, failed: results.filter((r) => !r.ok).length });
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { exportableRanges } from "@/lib/booking/availability";
import { buildIcs } from "@/lib/booking/ical";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

/** Calendario público (solo lectura) de una habitación, para pegar en Airbnb, Booking, etc. El token es el secreto de la URL. */
export async function GET(_req: Request, ctx: { params: Promise<{ token: string }> }) {
  const token = (await ctx.params).token.replace(/\.ics$/i, "");
  if (!/^[\w-]{10,64}$/.test(token)) return new NextResponse("Not found", { status: 404 });

  const room = await prisma.room.findUnique({ where: { icalToken: token }, select: { id: true, name: true } });
  if (!room) return new NextResponse("Not found", { status: 404 });

  const ics = buildIcs(room.name, await exportableRanges(room.id), new URL(siteUrl).hostname);
  return new NextResponse(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `inline; filename="calendario-${room.id}.ics"`,
      "Cache-Control": "public, max-age=300",
    },
  });
}

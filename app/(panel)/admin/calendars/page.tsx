import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import { siteUrl } from "@/lib/seo";
import CalendarsManager from "./CalendarsManager";

export const dynamic = "force-dynamic";

export default async function CalendarsPage() {
  await requireAdminPage();

  // Cada habitación necesita su token secreto para publicar el calendario .ics.
  const missing = await prisma.room.findMany({ where: { icalToken: null }, select: { id: true } });
  for (const { id } of missing) {
    await prisma.room.update({ where: { id }, data: { icalToken: crypto.randomBytes(18).toString("base64url") } });
  }

  const today = new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`);
  const rooms = await prisma.room.findMany({
    orderBy: { id: "asc" },
    include: {
      feeds: { orderBy: { id: "asc" }, include: { _count: { select: { blocks: true } } } },
      blocks: { where: { feedId: null, endDate: { gt: today } }, orderBy: { startDate: "asc" } },
    },
  });

  return (
    <CalendarsManager
      rooms={rooms.map((r) => ({
        id: r.id,
        name: r.name,
        active: r.active,
        exportUrl: `${siteUrl}/api/ical/${r.icalToken}.ics`,
        feeds: r.feeds.map((f) => ({
          id: f.id,
          name: f.name,
          url: f.url,
          events: f._count.blocks,
          lastSyncAt: f.lastSyncAt?.toISOString() ?? null,
          lastError: f.lastError,
        })),
        blocks: r.blocks.map((b) => ({ id: b.id, start: b.startDate.toISOString().slice(0, 10), end: b.endDate.toISOString().slice(0, 10), summary: b.summary ?? "" })),
      }))}
    />
  );
}

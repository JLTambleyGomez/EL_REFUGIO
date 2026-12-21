import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import RoomsManager from "./RoomsManager";

export const dynamic = "force-dynamic";

export default async function RoomsAdminPage() {
  await requireAdminPage();
  const [rooms, services] = await Promise.all([
    prisma.room.findMany({ orderBy: { id: "asc" }, include: { services: { select: { id: true } } } }),
    prisma.service.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <RoomsManager
      services={services}
      initialRooms={rooms.map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        capacity: r.capacity,
        prices: r.prices,
        images: r.images,
        active: r.active,
        serviceIds: r.services.map((s) => s.id),
        translations: (r.translations ?? {}) as Record<string, { name?: string; description?: string }>,
      }))}
    />
  );
}

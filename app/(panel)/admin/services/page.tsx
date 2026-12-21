import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import ServicesManager from "./ServicesManager";

export const dynamic = "force-dynamic";

export default async function ServicesAdminPage() {
  await requireAdminPage();
  const [services, rooms] = await Promise.all([
    prisma.service.findMany({ orderBy: { id: "asc" }, include: { cabanas: { select: { id: true } } } }),
    prisma.room.findMany({ orderBy: { id: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <ServicesManager
      rooms={rooms}
      initialServices={services.map((s) => ({
        id: s.id,
        name: s.name,
        description: s.description ?? "",
        price: s.price,
        extra: s.extra ?? false,
        image: s.images,
        roomIds: s.cabanas.map((r) => r.id),
        translations: (s.translations ?? {}) as Record<string, { name?: string; description?: string }>,
      }))}
    />
  );
}

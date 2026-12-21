import { cleanText, cleanTranslations, isImageRef, slugify, toInt, toPrice } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";

const ids = (raw: unknown) => (Array.isArray(raw) ? raw.map((n) => toInt(n, 0)).filter((n) => n > 0) : []);

export function parseRoomBody(body: Record<string, unknown>) {
  const name = cleanText(body.name, 200);
  const capacity = toInt(body.capacity, 0);
  const prices = Array.isArray(body.prices) ? body.prices.map(toPrice) : [];
  const images = Array.isArray(body.images) ? body.images.filter(isImageRef) : [];

  if (!name) return { error: "El nombre es obligatorio" } as const;
  if (capacity < 1 || capacity > 50) return { error: "La capacidad debe estar entre 1 y 50" } as const;
  if (prices.length === 0 || prices.some((p) => p === null)) {
    return { error: "Todos los precios deben ser números válidos" } as const;
  }

  return {
    data: {
      name,
      description: cleanText(body.description, 6000),
      capacity,
      prices: prices as number[],
      images,
      active: body.active === true,
      translations: cleanTranslations(body.translations) as Prisma.InputJsonValue,
    },
    serviceIds: ids(body.serviceIds),
  } as const;
}

export function parseServiceBody(body: Record<string, unknown>) {
  const name = cleanText(body.name, 200);
  const price = body.price === undefined || body.price === "" ? 0 : toPrice(body.price);
  const image = isImageRef(body.image) ? body.image : "";

  if (!name) return { error: "El nombre es obligatorio" } as const;
  if (price === null) return { error: "El precio debe ser un número válido" } as const;
  if (!image) return { error: "La imagen es obligatoria" } as const;

  return {
    data: {
      name,
      description: cleanText(body.description, 3000),
      price,
      extra: body.extra === true,
      images: image,
      translations: cleanTranslations(body.translations) as Prisma.InputJsonValue,
    },
    roomIds: ids(body.roomIds),
  } as const;
}

/** Slug único: agrega -2, -3… si ya existe. */
export async function uniqueSlug(name: string, ignoreId?: number) {
  const base = slugify(name);
  let slug = base;
  for (let n = 2; ; n++) {
    const clash = await prisma.service.findUnique({ where: { slug } });
    if (!clash || clash.id === ignoreId) return slug;
    slug = `${base}-${n}`;
  }
}

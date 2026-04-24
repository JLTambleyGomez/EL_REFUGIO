import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { uploadImage, deleteImage } from "@/lib/cloudinary/cloudinaryService";

/**
 * Helper para subir imágenes en Base64
 */
const uploadIfFile = async (file: File | null, folder: string) => {
  try {
    if (!file || !(file instanceof File) || file.size === 0) return null;
    if (!file.type.startsWith("image/")) return null;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    return await uploadImage(
      `data:${file.type};base64,${buffer.toString("base64")}`,
      folder
    );
  } catch (err) {
    console.error("❌ Error uploading file:", err);
    return null;
  }
};

// GET - Obtener una habitación específica
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const room = await prisma.room.findUnique({ where: { id: parseInt(id) } });
    
    if (!room) return NextResponse.json({ error: "Habitación no encontrada" }, { status: 404 });
    
    return NextResponse.json(room);
  } catch (error) {
    return NextResponse.json({ error: "Error al obtener la habitación" }, { status: 500 });
  }
}

// PUT - Actualizar habitación, precios e imágenes
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: idString } = await params;
    const id = parseInt(idString);

    const existing = await prisma.room.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Room not found" }, { status: 404 });

    const form = await req.formData();
    
    // 1. Extraer campos básicos o mantener existentes
    const name = (form.get("name") as string) ?? existing.name;
    const description = (form.get("description") as string) ?? existing.description;
    const capacity = parseInt(form.get("capacity") as string) || existing.capacity;
    const active = form.get("active") === "true";

    // 2. Extraer Array de Precios
    const pricesRaw = form.get("prices") as string;
    let prices: number[] = existing.prices;
    if (pricesRaw) {
      try {
        prices = JSON.parse(pricesRaw);
        
      } catch {
        prices = form.getAll("prices").map(p => parseFloat(p as string));
      }
    }

    const servicesRaw = form.get("services") as string;
    const serviceIds: number[] = servicesRaw ? JSON.parse(servicesRaw) : [];

    // 3. Manejo de Imágenes (toKeep son las URLs que el usuario NO borró)
    const toKeepRaw = form.get("toKeep") as string;
    const toKeep: string[] = toKeepRaw ? JSON.parse(toKeepRaw) : existing.images;
    
    const newFiles = form.getAll("images") as File[];

    // Identificar y borrar de Cloudinary las imágenes eliminadas
    const imagesToRemove = existing.images.filter(imgUrl => !toKeep.includes(imgUrl));
    
    for (const url of imagesToRemove) {
      const parts = url.split("/");
      const publicId = parts[parts.length - 1].split(".")[0];
      // Importante: Carpeta 'iku/rooms'
      await deleteImage(`iku/rooms/${publicId}`);
    }

    // Subir las nuevas imágenes
    const uploadPromises = newFiles.map(file => uploadIfFile(file, "iku/rooms"));
    const uploadedResults = await Promise.all(uploadPromises);
    const newUrls = uploadedResults.filter(r => r !== null).map(r => r!.url);

    // 4. Actualizar DB
    const updated = await prisma.room.update({
      where: { id },
      data: {
        name,
        description,
        capacity,
        prices, // Nuevo array de precios
        active,
        images: [...toKeep, ...newUrls],
    services: {
          // SET reemplaza todas las relaciones anteriores por estas nuevas
          set: serviceIds.map(id => ({ id }))
        }
      },
      include: { services: true }
    });
    
    return NextResponse.json(updated);
  } catch (error) {
    console.error("🔥 Error PUT /api/rooms/[id]:", error);
    return NextResponse.json({ error: "Error updating room" }, { status: 500 });
  }
}

// PATCH - Cambiar solo el estado de disponibilidad
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { active } = await req.json();

    const updated = await prisma.room.update({
      where: { id: parseInt(id) },
      data: { active },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Error patching room" }, { status: 500 });
  }
}

// DELETE - Borrar habitación y limpiar Cloudinary
export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: idString } = await params;
    const id = parseInt(idString);

    const room = await prisma.room.findUnique({ where: { id } });
    if (!room) return NextResponse.json({ error: "Habitación no encontrada" }, { status: 404 });

    // Borrar TODAS las fotos asociadas de Cloudinary
    for (const url of room.images) {
      const parts = url.split("/");
      const publicId = parts[parts.length - 1].split(".")[0];
      await deleteImage(`iku/rooms/${publicId}`);
    }

    await prisma.room.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("🔥 Error DELETE /api/rooms/[id]:", error);
    return NextResponse.json({ error: "Error deleting room" }, { status: 500 });
  }
}
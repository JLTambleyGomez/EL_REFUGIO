import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { uploadImage, deleteImage } from "@/lib/cloudinary/cloudinaryService";

function extractPublicId(url: string) {
  const parts = url.split("/");
  return parts[parts.length - 1].split(".")[0];
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: idString } = await params;
    const id = parseInt(idString);
    const formData = await req.formData();

    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "No encontrado" }, { status: 404 });

    // 1. Helper de Slugify
    const slugify = (text: string) => 
      text
        .toString()
        .toLowerCase()
        .trim()
        .normalize('NFD') // Quita acentos (Amazonía -> amazonia)
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, "-")
        .replace(/[^\w-]+/g, "");

    const name = (formData.get("name") as string) || existing.name;
    const description = (formData.get("description") as string) || existing.description;
    const priceRaw = formData.get("price");
    const price = priceRaw ? parseFloat(priceRaw as string) : existing.price;
    const cabanaIdsRaw = formData.get("cabanaIds") as string;
    const extraRaw = formData.get("extra") as string;
    const extra = extraRaw === "true";
    
    // 1. Manejo de Imágenes
    const imageFile = formData.get("images") as File | null;
    if (imageFile && imageFile.size > 0) {
      const publicId = extractPublicId(existing.images);
      if (publicId) {
        await deleteImage(`iku/services/${publicId}`);
      }
      
      const bytes = await imageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploaded = await uploadImage(
        `data:${imageFile.type};base64,${buffer.toString("base64")}`,
        "iku/services"
      );
      if (!uploaded) return NextResponse.json({ error: "Error al subir imagen" }, { status: 400 });
    }
    
    // 2. Generar el nuevo slug basado en el nombre actualizado
    const slug = name !== existing.name ? slugify(name) : existing.slug;

    let imageUrl = existing.images;
    const newImageFile = formData.get("images") as File | null;

    if (newImageFile && newImageFile.size > 0) {
      // Intenta extraer el publicId solo si existe la imagen
      const publicId = extractPublicId(existing.images);
      if (publicId) {
        await deleteImage(`iku/services/${publicId}`);
      }
      
      const bytes = await newImageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploaded = await uploadImage(
        `data:${newImageFile.type};base64,${buffer.toString("base64")}`,
        "iku/services"
      );
      imageUrl = uploaded.url;
    }

    const updated = await prisma.service.update({
      where: { id },
      data: {
        name,
        slug, // 3. Guardamos el slug actualizado
        description,
        price,
        extra,
        images: imageUrl,
        cabanas: {
          set: cabanaIdsRaw ? JSON.parse(cabanaIdsRaw).map((id: number) => ({ id })) : undefined,
        },
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("Error en PUT service:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const service = await prisma.service.findUnique({ where: { id: parseInt(id) } });

    if (service) {
      await deleteImage(`iku/services/${extractPublicId(service.images)}`);
      await prisma.service.delete({ where: { id: parseInt(id) } });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
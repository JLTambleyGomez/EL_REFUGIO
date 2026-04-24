import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { uploadImage } from "@/lib/cloudinary/cloudinaryService";

// Helper Base64 consistente con tus otros módulos
const uploadIfFile = async (file: File | null, folder: string) => {
  if (!file || !(file instanceof File) || file.size === 0) return null;
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  return await uploadImage(
    `data:${file.type};base64,${buffer.toString("base64")}`,
    folder
  );
};

// Helper para generar slugs
const slugify = (text: string) => text.toLowerCase().replace(/\s+/g, "-");

export async function GET() {
  try {
    const services = await prisma.service.findMany({
      include: { cabanas: true },
    });
    return NextResponse.json(services);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const name = formData.get("name") as string;
    const description = formData.get("description") as string;
    const priceRaw = formData.get("price");
    const price = priceRaw ? parseFloat(priceRaw as string) : 0;
    const extraRaw = formData.get("extra") as string;
    const extra = extraRaw === "true";
    const cabanaIdsRaw = formData.get("cabanaIds") as string;
    const cabanaIds: number[] = cabanaIdsRaw ? JSON.parse(cabanaIdsRaw) : [];
    
    const imageFile = formData.get("images") as File | null;

    // Subir imagen
    const uploaded = await uploadIfFile(imageFile, "iku/services");
    if (!uploaded) return NextResponse.json({ error: "Imagen requerida" }, { status: 400 });

    const newService = await prisma.service.create({
      data: {
        name,
        description,
        slug: slugify(name),
        price,
        extra,
        images: uploaded.url,
        cabanas: {
          connect: cabanaIds.map(id => ({ id })),
        },
      },
    });

    return NextResponse.json(newService, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
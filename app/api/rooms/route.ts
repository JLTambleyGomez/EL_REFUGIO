import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { uploadImage } from "@/lib/cloudinary/cloudinaryService";

/**
 * Helper para subir archivos a Cloudinary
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

// GET - Listar todas las habitaciones incluyendo sus servicios
export async function GET() {
  try {
    const rooms = await prisma.room.findMany({
      orderBy: { id: "asc" },
      include: { 
        services: true // <--- ESTO ES LA CLAVE: Trae la relación Many-to-Many
      },
    });
    
    return NextResponse.json(rooms);
  } catch (error) {
    console.error("🔥 Error GET /api/rooms:", error);
    return NextResponse.json(
      { error: "Error fetching rooms", details: String(error) }, 
      { status: 500 }
    );
  }
}

// POST - Crear una nueva habitación con precios por ocupación
export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();

    console.log(form)
    // 1. Extraer campos básicos
    const name = form.get("name") as string;
    const description = form.get("description") as string;
    const capacity = parseInt(form.get("capacity") as string);
    const active = form.get("active") === "true";

    // 2. Extraer el array de precios (prices)
    // Asumiendo que desde el front envías 'prices' como un string JSON o múltiples entradas
    const pricesRaw = form.get("prices") as string; 
    let prices: number[] = [];
const servicesRaw = form.get("services") as string;
    const serviceIds: number[] = servicesRaw ? JSON.parse(servicesRaw) : [];

    try {
      // Intentamos parsear si viene como JSON string "[100, 200]"
      prices = JSON.parse(pricesRaw);
    } catch {
      // Si no es JSON, intentamos obtener todos los valores si se enviaron por separado
      prices = form.getAll("prices").map(p => parseFloat(p as string));
    }

    // Validación mínima
    if (!name || isNaN(capacity) || prices.length === 0) {
      return NextResponse.json({ error: "Faltan campos obligatorios o precios" }, { status: 400 });
    }

    // 3. Gestión de Imágenes
    const imageFiles = form.getAll("images") as File[];
    const uploadPromises = imageFiles.map((file) => 
      uploadIfFile(file, "iku/rooms")
    );
    
    const results = await Promise.all(uploadPromises);
    const imageUrls = results
      .filter((res) => res !== null)
      .map((res) => res!.url);

    // 4. Crear en la base de datos (Modelo Room)
 const newRoom = await prisma.room.create({
      data: {
        name,
        description: form.get("description") as string,
        capacity,
        prices: JSON.parse(pricesRaw),
        images: imageUrls,
        active: form.get("active") === "true",
        // CONEXIÓN CON SERVICIOS
        services: {
          connect: serviceIds.map(id => ({ id }))
        }
      },
      include: { services: true } // Para devolver la habitación con sus servicios
    });
    console.log(newRoom);
    return NextResponse.json(newRoom, { status: 201 });

  } catch (error) {
    console.error("🔥 Error POST /api/rooms:", error);
    return NextResponse.json(
      { error: "Error creating room", detail: String(error) },
      { status: 500 }
    );
  }
}
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { UPLOAD_FOLDERS, signUpload, type UploadFolder } from "@/lib/cloudinary/cloudinaryService";

export const dynamic = "force-dynamic";

/**
 * Entrega una firma para subir directo desde el navegador a Cloudinary.
 * Así los videos pesados no pasan por la función (Vercel limita el cuerpo a ~4.5 MB).
 */
export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    return NextResponse.json({ error: "Cloudinary no está configurado en el servidor" }, { status: 500 });
  }

  const { folder } = (await req.json().catch(() => ({}))) as { folder?: string };
  const target = (UPLOAD_FOLDERS as readonly string[]).includes(folder ?? "") ? (folder as UploadFolder) : "iku/site";
  return NextResponse.json(signUpload(target));
}

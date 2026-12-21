import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary/cloudinary";
import { deleteByUrl, isCloudinaryUrl } from "@/lib/cloudinary/cloudinaryService";

export const dynamic = "force-dynamic";

type Kind = "image" | "video";

/** Biblioteca de medios: lista lo subido a Cloudinary bajo la carpeta iku/. */
export async function GET(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const kind: Kind = req.nextUrl.searchParams.get("kind") === "video" ? "video" : "image";
  const cursor = req.nextUrl.searchParams.get("cursor") || undefined;

  try {
    const res = await cloudinary.api.resources({
      type: "upload",
      resource_type: kind,
      prefix: "iku/",
      max_results: 40,
      next_cursor: cursor,
    });
    return NextResponse.json({
      items: (res.resources as Array<{ secure_url: string; public_id: string; bytes: number; created_at: string; width?: number; height?: number }>).map(
        (r) => ({ url: r.secure_url, publicId: r.public_id, bytes: r.bytes, createdAt: r.created_at, width: r.width, height: r.height }),
      ),
      nextCursor: res.next_cursor ?? null,
    });
  } catch (error) {
    console.error("GET /api/admin/media", error);
    return NextResponse.json({ error: "No se pudo leer la biblioteca de Cloudinary" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { url } = (await req.json().catch(() => ({}))) as { url?: string };
  if (!isCloudinaryUrl(url)) return NextResponse.json({ error: "URL no válida" }, { status: 400 });
  await deleteByUrl(url);
  return NextResponse.json({ success: true });
}

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Cambio de contraseña del administrador con sesión activa.
export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { currentPassword, newPassword } = (await req.json().catch(() => ({}))) as {
    currentPassword?: string;
    newPassword?: string;
  };
  if (!currentPassword || !newPassword) return NextResponse.json({ error: "Faltan datos" }, { status: 400 });
  if (newPassword.length < 10) return NextResponse.json({ error: "La nueva contraseña debe tener al menos 10 caracteres" }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { id: Number(session.user.id) } });
  if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
    return NextResponse.json({ error: "La contraseña actual no es correcta" }, { status: 400 });
  }

  await prisma.user.update({ where: { id: user.id }, data: { password: await bcrypt.hash(newPassword, 12) } });
  return NextResponse.json({ success: true });
}

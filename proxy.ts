import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(request: NextRequest) {

const { searchParams, pathname } = request.nextUrl;

if (pathname === "/") {
    const boldStatus = searchParams.get("bold-tx-status");
    const boldOrderId = searchParams.get("bold-order-id");

    if (boldStatus && boldOrderId) {
      // Clonamos la URL y cambiamos el destino a /reserva
      const url = request.nextUrl.clone();
if (boldOrderId.startsWith("DON-")) {
      url.pathname = "/thank-you";
    } else {
      // Si es una reserva normal, va a /reserva
      url.pathname = "/reserva";
    }      
      // Retornamos la redirección inmediata
      return NextResponse.redirect(url);
    }


  }

  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  const isAdmin = token?.admin === true;

if (pathname.startsWith("/api/users")) {
    if (!isAdmin) {
      return NextResponse.json({ message: "No autorizado" }, { status: 401 });
    }
  }

const isWriteMethod = ["POST", "PUT", "PATCH", "DELETE"].includes(request.method);
  const isProtectedPath = pathname.startsWith("/api/services") || pathname.startsWith("/api/cabins");

  if (isProtectedPath && isWriteMethod) {
    if (!isAdmin) {
      return NextResponse.json({ message: "No autorizado: Se requiere rol de Admin" }, { status: 401 });
    }
  }

  return NextResponse.next();
}


export const config = {
   matcher: ["/","/api/:path*"],
};

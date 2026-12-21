import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { detectLocale, isLocale } from "@/lib/i18n/config";

// Rutas que no llevan prefijo de idioma.
const NO_LOCALE = /^\/(api|admin|login|_next|favicon\.ico|robots\.txt|sitemap\.xml)(\/|$)/;

const isWrite = (method: string) => ["POST", "PUT", "PATCH", "DELETE"].includes(method);

// Escrituras públicas permitidas sin sesión de administrador.
const PUBLIC_WRITES = [/^\/api\/auth(\/|$)/, /^\/api\/contact$/, /^\/api\/bookings$/, /^\/api\/bold\/webhook$/];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. API: las escrituras exigen un administrador (cada endpoint además lo verifica por su cuenta).
  if (pathname.startsWith("/api/")) {
    const needsAdmin =
      pathname.startsWith("/api/admin") || (isWrite(request.method) && !PUBLIC_WRITES.some((re) => re.test(pathname)));
    if (needsAdmin) {
      const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
      if (token?.admin !== true) {
        return NextResponse.json({ error: "No autorizado" }, { status: 401 });
      }
    }
    return NextResponse.next();
  }

  // 2. Panel y login: sin idioma.
  if (NO_LOCALE.test(pathname)) return NextResponse.next();

  // 3. Páginas públicas: garantizar prefijo de idioma.
  const first = pathname.split("/")[1];
  if (isLocale(first)) return NextResponse.next();

  const locale = detectLocale(request.headers.get("accept-language"));
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url, 308);
}

export const config = {
  // Todo menos archivos estáticos (cualquier ruta con extensión) y _next.
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};

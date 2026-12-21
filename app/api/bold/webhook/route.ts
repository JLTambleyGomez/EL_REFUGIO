import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { approveBooking, webhookSecret } from "@/lib/booking/payments";

export const dynamic = "force-dynamic";

/** Bold firma el cuerpo: HMAC-SHA256 con la llave secreta sobre el cuerpo en base64. En pruebas la llave es vacía. */
function validSignature(rawBody: string, header: string | null) {
  if (!header) return false;
  const expected = crypto.createHmac("sha256", webhookSecret()).update(Buffer.from(rawBody).toString("base64")).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(header);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();

  if (!validSignature(rawBody, req.headers.get("x-bold-signature"))) {
    return NextResponse.json({ error: "Firma inválida" }, { status: 401 });
  }

  let body: { type?: string; data?: { amount?: { total?: number }; metadata?: { reference?: string } } };
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  if (body.type !== "SALE_APPROVED") {
    return NextResponse.json({ received: true, message: "Evento ignorado" });
  }

  const orderId = body.data?.metadata?.reference;
  if (!orderId) return NextResponse.json({ error: "Falta referencia" }, { status: 400 });

  try {
    const result = await approveBooking(orderId, body.data?.amount?.total);
    if (result === "not_found") return NextResponse.json({ error: "Reserva no encontrada" }, { status: 404 });
    return NextResponse.json({ received: true, message: result === "already" ? "Ya procesada" : undefined });
  } catch (error) {
    console.error("Error crítico en webhook de Bold:", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

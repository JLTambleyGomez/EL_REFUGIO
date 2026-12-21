import { NextRequest, NextResponse, after } from "next/server";
import crypto from "node:crypto";
import { approveBooking, rejectBooking, voidBooking, webhookSecret } from "@/lib/booking/payments";

export const dynamic = "force-dynamic";

/** Bold firma el cuerpo: HMAC-SHA256 con la llave secreta sobre el cuerpo en base64. En pruebas la llave es vacía. */
function validSignature(rawBody: string, header: string | null) {
  if (!header) return false;
  const expected = crypto.createHmac("sha256", webhookSecret()).update(Buffer.from(rawBody).toString("base64")).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(header);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

type WebhookBody = {
  type?: string;
  data?: {
    amount?: { total?: number };
    metadata?: { reference?: string };
  };
};

export async function POST(req: NextRequest) {
  const rawBody = await req.text();

  if (!validSignature(rawBody, req.headers.get("x-bold-signature"))) {
    return NextResponse.json({ error: "Firma inválida" }, { status: 401 });
  }

  let body: WebhookBody;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const type = body.type;
  const orderId = body.data?.metadata?.reference;

  // Bold exige responder 200 en menos de 2 s; si no, reintenta hasta 5 veces.
  // El procesamiento (base de datos + correos) se hace después de responder.
  if (type && orderId) {
    after(async () => {
      try {
        if (type === "SALE_APPROVED") {
          const result = await approveBooking(orderId, body.data?.amount?.total);
          console.log(`Webhook Bold SALE_APPROVED ${orderId}: ${result}`);
        } else if (type === "SALE_REJECTED") {
          const result = await rejectBooking(orderId);
          console.log(`Webhook Bold SALE_REJECTED ${orderId}: ${result}`);
        } else if (type === "VOID_APPROVED") {
          const result = await voidBooking(orderId);
          console.log(`Webhook Bold VOID_APPROVED ${orderId}: ${result}`);
        } else {
          console.log(`Webhook Bold ${type} ${orderId}: ignorado`);
        }
      } catch (error) {
        console.error("Error procesando webhook de Bold:", error);
      }
    });
  }

  return NextResponse.json({ received: true });
}

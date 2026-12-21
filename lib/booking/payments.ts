import crypto from "node:crypto";
import { Resend } from "resend";
import { prisma } from "@/lib/prisma";
import { telephone } from "@/lib/seo";
import { hasConflict } from "./availability";
import { nightsBetween } from "./dates";

/**
 * BOLD_MODE=test (por defecto) usa las llaves de pruebas de Bold; BOLD_MODE=live, las de producción.
 * En pruebas Bold no envía webhooks y firma con llave vacía, por eso se confirma con el retorno del pago.
 */
export const isBoldLive = () => process.env.BOLD_MODE === "live";

export const webhookSecret = () => (isBoldLive() ? process.env.BOLD_SECRET_KEY ?? "" : "");

export const integritySignature = (orderId: string, amount: number, currency: string, secret: string) =>
  crypto.createHash("sha256").update(`${orderId}${amount}${currency}${secret}`).digest("hex");

export const newOrderId = () => `ER-${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}`.toUpperCase();

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type BookingRow = NonNullable<Awaited<ReturnType<typeof prisma.booking.findUnique>>>;

async function sendEmails(booking: BookingRow, notes: string[]) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("RESEND_API_KEY no configurada: no se enviaron correos de confirmación.");
    return;
  }
  const room = await prisma.room.findUnique({ where: { id: booking.cabanaId }, select: { name: true } });
  const resend = new Resend(apiKey);
  const from = process.env.MAIL_FROM || "Ecohotel El Refugio <onboarding@resend.dev>";
  const owner = process.env.BOOKING_NOTIFY_EMAIL;
  const fmt = (d: Date) => new Date(d).toLocaleDateString("es-CO", { dateStyle: "full", timeZone: "UTC" });
  const nights = nightsBetween(booking.startDate, booking.endDate);

  const details = `
    <p><strong>${escapeHtml(room?.name ?? `Habitación #${booking.cabanaId}`)}</strong></p>
    <p>Entrada: ${fmt(booking.startDate)}<br/>Salida: ${fmt(booking.endDate)}<br/>${nights} ${nights === 1 ? "noche" : "noches"} · ${booking.guests} ${booking.guests === 1 ? "huésped" : "huéspedes"}</p>
    <p>Total pagado: $${booking.totalAmount.toLocaleString("es-CO")} COP<br/>Orden: ${escapeHtml(booking.orderId)}</p>`;

  const jobs = [
    resend.emails.send({
      from,
      to: booking.userEmail,
      subject: "¡Tu estadía en Ecohotel El Refugio está confirmada!",
      html: `<div style="font-family:Helvetica,sans-serif;max-width:600px;margin:auto;padding:32px">
        <h1>Tu escape a la selva te espera</h1>
        <p>Hola <strong>${escapeHtml(booking.userName)}</strong>, confirmamos tu reserva. Tu pago fue procesado con éxito.</p>
        ${details}
        <p>Para cualquier consulta escríbenos por WhatsApp: <strong>${escapeHtml(telephone)}</strong>.</p>
        <p>Equipo Ecohotel El Refugio</p></div>`,
    }),
  ];
  if (owner) {
    const warn = notes.length ? `<p style="color:#b91c1c"><strong>⚠ Revisar:</strong> ${notes.map(escapeHtml).join(" · ")}</p>` : "";
    jobs.push(
      resend.emails.send({
        from,
        to: owner,
        subject: notes.length ? "⚠ Nueva reserva pagada: requiere revisión" : "Nueva reserva confirmada",
        html: `<div style="font-family:Helvetica,sans-serif;max-width:600px;margin:auto;padding:32px">
          <h1>Nueva reserva</h1>${warn}
          <p>Huésped: <strong>${escapeHtml(booking.userName)}</strong> (${escapeHtml(booking.userEmail)}${booking.phone ? `, ${escapeHtml(booking.phone)}` : ""})</p>${details}</div>`,
      }),
    );
  }
  const results = await Promise.allSettled(jobs);
  results.forEach((r) => r.status === "rejected" && console.error("Error enviando correo:", r.reason));
}

/**
 * Marca la reserva como pagada. Es atómico: si Bold reintenta el webhook o el cliente vuelve dos veces,
 * solo la primera llamada cambia el estado y envía correos.
 * `paidAmount` (si se conoce) se compara con el total guardado y cualquier diferencia se avisa al dueño.
 */
export async function approveBooking(orderId: string, paidAmount?: number): Promise<"approved" | "already" | "not_found"> {
  const claimed = await prisma.booking.updateMany({ where: { orderId, status: "PENDING" }, data: { status: "APPROVED" } });
  if (claimed.count === 0) {
    const exists = await prisma.booking.findUnique({ where: { orderId }, select: { status: true } });
    if (!exists) return "not_found";
    // Si el pago llegó cuando la reserva ya se había cancelado, se reactiva: el dinero ya se cobró.
    if (exists.status !== "CANCELLED") return "already";
    await prisma.booking.update({ where: { orderId }, data: { status: "APPROVED" } });
  }

  const booking = await prisma.booking.findUniqueOrThrow({ where: { orderId } });
  const notes: string[] = [];
  if (paidAmount !== undefined && Math.round(paidAmount) !== Math.round(booking.totalAmount)) {
    notes.push(`El monto pagado (${paidAmount}) no coincide con el esperado (${booking.totalAmount})`);
  }
  // Las fechas se liberan a los 30 min sin pago: si otro huésped las tomó mientras tanto, hay que resolverlo a mano.
  if (await hasConflict(prisma, booking.cabanaId, booking.startDate, booking.endDate, orderId)) {
    notes.push("Las fechas se cruzan con otra reserva o bloqueo (el pago llegó después de que se liberaron)");
  }
  await sendEmails(booking, notes);
  return "approved";
}

/** Cancela una reserva pendiente cuando Bold notifica que el pago fue rechazado. */
export async function rejectBooking(orderId: string): Promise<"cancelled" | "already" | "not_found"> {
  const cancelled = await prisma.booking.updateMany({ where: { orderId, status: "PENDING" }, data: { status: "CANCELLED" } });
  if (cancelled.count > 0) return "cancelled";
  const exists = await prisma.booking.findUnique({ where: { orderId }, select: { status: true } });
  return exists ? "already" : "not_found";
}

/** Cancela una reserva ya aprobada cuando Bold notifica que la transacción fue anulada. */
export async function voidBooking(orderId: string): Promise<"cancelled" | "already" | "not_found"> {
  const cancelled = await prisma.booking.updateMany({ where: { orderId, status: "APPROVED" }, data: { status: "CANCELLED" } });
  if (cancelled.count > 0) return "cancelled";
  const exists = await prisma.booking.findUnique({ where: { orderId }, select: { status: true } });
  return exists ? "already" : "not_found";
}

/**
 * Pregunta a Bold por el estado real de una orden (servicio de respaldo del webhook).
 * Solo funciona con llaves de producción; en pruebas Bold no registra notificaciones.
 */
export async function boldSaysApproved(orderId: string): Promise<{ approved: boolean; amount?: number }> {
  const key = process.env.BOLD_API_KEY;
  if (!key) return { approved: false };
  try {
    const res = await fetch(
      `https://integrations.api.bold.co/payments/webhook/notifications/${encodeURIComponent(orderId)}?is_external_reference=true`,
      { headers: { Authorization: `x-api-key ${key}` }, cache: "no-store", signal: AbortSignal.timeout(6000) },
    );
    if (!res.ok) return { approved: false };
    const data = (await res.json()) as { notifications?: Array<{ type?: string; data?: { amount?: { total?: number } } }> };
    const hit = data.notifications?.find((n) => n.type === "SALE_APPROVED");
    return { approved: !!hit, amount: hit?.data?.amount?.total };
  } catch {
    return { approved: false };
  }
}

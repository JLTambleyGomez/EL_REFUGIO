import type { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { addDays, nightsList, toDay } from "./dates";

/** Minutos que una reserva sin pagar retiene las fechas. */
export const HOLD_MINUTES = 30;

type Db = Pick<Prisma.TransactionClient, "booking" | "calendarBlock">;

const holdCutoff = () => new Date(Date.now() - HOLD_MINUTES * 60_000);

/** Reservas que ocupan fechas: pagadas, o pendientes dentro de su ventana de pago. */
const activeBookings = (): Prisma.BookingWhereInput => ({
  OR: [{ status: "APPROVED" }, { status: "PENDING", createdAt: { gt: holdCutoff() } }],
});

/** ¿Hay alguna reserva o bloqueo que se cruce con [start, end)? */
export async function hasConflict(db: Db, roomId: number, start: Date, end: Date, ignoreOrderId?: string) {
  const [booking, block] = await Promise.all([
    db.booking.findFirst({
      where: {
        cabanaId: roomId,
        startDate: { lt: end },
        endDate: { gt: start },
        ...(ignoreOrderId && { NOT: { orderId: ignoreOrderId } }),
        AND: [activeBookings()],
      },
      select: { id: true },
    }),
    db.calendarBlock.findFirst({
      where: { roomId, startDate: { lt: end }, endDate: { gt: start } },
      select: { id: true },
    }),
  ]);
  return !!(booking || block);
}

/** Noches ocupadas ("YYYY-MM-DD") de una habitación dentro de [from, to). */
export async function busyNights(roomId: number, from: Date, to: Date): Promise<string[]> {
  const overlap = { startDate: { lt: to }, endDate: { gt: from } };
  const [bookings, blocks] = await Promise.all([
    prisma.booking.findMany({ where: { cabanaId: roomId, ...overlap, AND: [activeBookings()] }, select: { startDate: true, endDate: true } }),
    prisma.calendarBlock.findMany({ where: { roomId, ...overlap }, select: { startDate: true, endDate: true } }),
  ]);

  const busy = new Set<string>();
  for (const r of [...bookings, ...blocks]) {
    for (const night of nightsList(r.startDate < from ? from : r.startDate, r.endDate > to ? to : r.endDate)) busy.add(night);
  }
  return [...busy].sort();
}

/** Rangos de bloqueo para exportar por iCal: solo reservas propias pagadas y bloqueos manuales (nunca los importados, para no crear bucles). */
export async function exportableRanges(roomId: number) {
  const since = addDays(new Date(`${toDay(new Date())}T00:00:00.000Z`), -1);
  const [bookings, manual] = await Promise.all([
    prisma.booking.findMany({
      where: { cabanaId: roomId, status: "APPROVED", endDate: { gt: since } },
      select: { orderId: true, startDate: true, endDate: true },
    }),
    prisma.calendarBlock.findMany({
      where: { roomId, feedId: null, endDate: { gt: since } },
      select: { id: true, startDate: true, endDate: true, summary: true },
    }),
  ]);
  return [
    ...bookings.map((b) => ({ uid: `booking-${b.orderId}`, start: b.startDate, end: b.endDate, summary: "Reservado" })),
    ...manual.map((b) => ({ uid: `block-${b.id}`, start: b.startDate, end: b.endDate, summary: b.summary || "No disponible" })),
  ];
}

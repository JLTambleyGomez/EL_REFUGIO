import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";

const STATUS: Record<string, { label: string; cls: string }> = {
  APPROVED: { label: "Pagada", cls: "bg-lime-500/15 text-lime-300" },
  PENDING: { label: "Pendiente de pago", cls: "bg-amber-500/15 text-amber-300" },
  CANCELLED: { label: "Cancelada", cls: "bg-red-500/15 text-red-300" },
};
const day = (d: Date) => d.toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default async function BookingsPage() {
  await requireAdminPage();
  const bookings = await prisma.booking.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  const rooms = await prisma.room.findMany({ select: { id: true, name: true } });
  const roomName = new Map(rooms.map((r) => [r.id, r.name]));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Reservas</h1>
        <p className="mt-1 text-sm text-zinc-400">Reservas hechas en la web. Las pendientes retienen las fechas 30 minutos y luego se liberan solas.</p>
      </header>

      {bookings.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-white/10 py-16 text-center text-zinc-500">Todavía no hay reservas.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="p-3">Huésped</th><th className="p-3">Habitación</th><th className="p-3">Fechas</th><th className="p-3">Huéspedes</th><th className="p-3">Total</th><th className="p-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {bookings.map((b) => {
                const st = STATUS[b.status] ?? { label: b.status, cls: "bg-white/10 text-zinc-300" };
                return (
                  <tr key={b.id} className="align-top">
                    <td className="p-3"><p className="font-semibold">{b.userName}</p><p className="text-xs text-zinc-500">{b.userEmail}{b.phone ? ` · ${b.phone}` : ""}</p></td>
                    <td className="p-3">{roomName.get(b.cabanaId) ?? `#${b.cabanaId}`}</td>
                    <td className="p-3 whitespace-nowrap">{day(b.startDate)} → {day(b.endDate)}</td>
                    <td className="p-3">{b.guests}</td>
                    <td className="p-3 whitespace-nowrap">${b.totalAmount.toLocaleString("es-CO")}</td>
                    <td className="p-3"><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${st.cls}`}>{st.label}</span><p className="mt-1 font-mono text-[10px] text-zinc-600">{b.orderId}</p></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

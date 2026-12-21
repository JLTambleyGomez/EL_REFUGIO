import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock, XCircle, HelpCircle } from "lucide-react";
import { isLocale } from "@/lib/i18n/config";
import { prisma } from "@/lib/prisma";
import { approveBooking, boldSaysApproved, isBoldLive } from "@/lib/booking/payments";
import { bookingStrings } from "@/lib/booking/strings";
import { nightsBetween } from "@/lib/booking/dates";
import PendingRefresher from "./PendingRefresher";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** A donde Bold devuelve al cliente tras pagar (parámetros bold-order-id y bold-tx-status). */
export default async function BookingResultPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const s = bookingStrings(locale);

  const query = await searchParams;
  const orderId = first(query["bold-order-id"]);
  const txStatus = first(query["bold-tx-status"]).toLowerCase();

  let booking = /^[\w-]{6,60}$/.test(orderId) ? await prisma.booking.findUnique({ where: { orderId } }) : null;

  // El parámetro de la URL lo puede escribir cualquiera: nunca basta por sí solo para dar un pago por bueno.
  // En producción se confirma con Bold; en pruebas (Bold no envía webhook) se acepta el retorno.
  if (booking?.status === "PENDING" && txStatus === "approved") {
    let confirmed = false;
    let paid: number | undefined;
    if (isBoldLive()) {
      const check = await boldSaysApproved(orderId);
      confirmed = check.approved;
      paid = check.amount;
    } else {
      confirmed = true;
    }
    if (confirmed) {
      await approveBooking(orderId, paid).catch((e) => console.error("approveBooking", e));
      booking = await prisma.booking.findUnique({ where: { orderId } });
    }
  }

  const room = booking ? await prisma.room.findUnique({ where: { id: booking.cabanaId }, select: { name: true } }) : null;

  const state = !booking
    ? "unknown"
    : booking.status === "APPROVED"
      ? "ok"
      : ["rejected", "failed", "void", "cancelled", "canceled"].includes(txStatus)
        ? "fail"
        : "pending";

  const okText = booking ? s.resultOkText.replace("{email}", booking.userEmail) : s.resultOkText;
  const view = {
    ok: { icon: CheckCircle2, color: "text-primary", title: s.resultOkTitle, text: okText },
    pending: { icon: Clock, color: "text-amber-400", title: s.resultPendingTitle, text: s.resultPendingText },
    fail: { icon: XCircle, color: "text-red-400", title: s.resultFailTitle, text: s.resultFailText },
    unknown: { icon: HelpCircle, color: "text-zinc-400", title: s.resultUnknownTitle, text: s.resultUnknownText },
  }[state];
  const Icon = view.icon;
  const fmt = (d: Date) => d.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <main className="grid min-h-screen place-items-center bg-zinc-950 px-6 pb-20 pt-32 text-zinc-200">
      {state === "pending" && <PendingRefresher />}
      <div className="w-full max-w-lg rounded-[2rem] border border-white/10 bg-zinc-900/60 p-10 text-center">
        <Icon size={56} className={`mx-auto mb-6 ${view.color}`} aria-hidden="true" />
        <h1 className="mb-3 text-3xl font-bold tracking-tight text-white">{view.title}</h1>
        <p className="mb-8 text-zinc-400">{view.text}</p>

        {booking && state !== "unknown" && (
          <dl className="mb-8 space-y-2 rounded-2xl bg-white/5 p-5 text-left text-sm">
            {room && <div className="flex justify-between gap-4"><dt className="text-zinc-500">{s.room}</dt><dd className="font-semibold text-white">{room.name}</dd></div>}
            <div className="flex justify-between gap-4"><dt className="text-zinc-500">{s.checkIn}</dt><dd className="text-white">{fmt(booking.startDate)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-zinc-500">{s.checkOut}</dt><dd className="text-white">{fmt(booking.endDate)}</dd></div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">{s.guests}</dt>
              <dd className="text-white">{booking.guests} · {nightsBetween(booking.startDate, booking.endDate)} {s.nights}</dd>
            </div>
            <div className="flex justify-between gap-4"><dt className="text-zinc-500">{s.order}</dt><dd className="font-mono text-xs text-white">{booking.orderId}</dd></div>
          </dl>
        )}

        <Link href={`/${locale}`} className="inline-block rounded-2xl bg-primary px-8 py-4 text-sm font-black uppercase tracking-[0.15em] text-black transition hover:brightness-110">
          {s.backHome}
        </Link>
      </div>
    </main>
  );
}

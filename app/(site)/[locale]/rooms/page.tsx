import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CheckCircle2, ShieldCheck, Users } from "lucide-react";
import { isLocale } from "@/lib/i18n/config";
import { getCms } from "@/lib/cms/content";
import { buildMetadata } from "@/lib/cms/site";
import { formatCop, getPublicRooms, minPrice, translate } from "@/lib/catalog";
import CmsSection from "@/app/components/CmsSection";
import { CmsImage } from "@/app/components/CmsMedia";
import RichText from "@/app/components/RichText";
import { BookButton } from "@/app/components/BookingModal";

type Props = { params: Promise<{ locale: string }> };

export { generateStaticParams } from "@/lib/i18n/params";
export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return buildMetadata(await getCms(locale), "rooms", "/rooms");
}

async function loadRooms() {
  try {
    return await getPublicRooms();
  } catch (error) {
    console.error("[rooms] no se pudieron cargar las habitaciones:", error);
    return [];
  }
}

export default async function RoomsPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const cms = await getCms(locale);
  const rooms = await loadRooms();
  const label = (k: string, vars?: Record<string, string | number>) => cms.t(`site.labels.${k}`, vars);

  return (
    <main className="min-h-screen bg-zinc-950 pt-24 text-zinc-200">
      <CmsSection cms={cms} id="rooms.header" className="mx-auto max-w-4xl px-6 py-20 text-center">
        <span className="mb-4 block text-xs font-bold uppercase tracking-[0.3em] text-primary">{cms.t("rooms.header.kicker")}</span>
        <h1 className="mb-6 text-5xl font-bold uppercase tracking-tighter text-white md:text-7xl">
          <RichText text={cms.t("rooms.header.title")} />
        </h1>
        <p className="text-lg leading-relaxed text-zinc-400">{cms.t("rooms.header.text")}</p>
      </CmsSection>

      <section className="mx-auto max-w-7xl px-6 pb-32 md:px-10 lg:px-20" aria-label="Rooms">
        {rooms.length === 0 ? (
          <p className="py-16 text-center text-zinc-500">{label("noRooms")}</p>
        ) : (
          <div className="grid grid-cols-1 gap-16">
            {rooms.map((room) => {
              const info = translate(room, locale);
              const price = minPrice(room.prices);
              return (
                <article
                  key={room.id}
                  className="overflow-hidden rounded-[3rem] border border-white/5 bg-zinc-900/30 transition-all duration-500 hover:border-white/10"
                >
                  <div className="grid gap-8 lg:grid-cols-2">
                    <div className="p-4">
                      <div className="relative mb-4 h-[400px] w-full overflow-hidden rounded-[2rem] bg-zinc-800">
                        {room.images[0] && (
                          <CmsImage src={room.images[0]} alt={info.name} className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" priority={room.id === rooms[0].id} />
                        )}
                      </div>
                      {room.images.length > 1 && (
                        <div className="grid grid-cols-4 gap-4 px-2">
                          {room.images.slice(1, 9).map((img, idx) => (
                            <div key={img + idx} className="relative h-20 overflow-hidden rounded-xl border border-white/10">
                              <CmsImage src={img} alt={`${info.name} ${idx + 2}`} className="object-cover opacity-70" sizes="120px" />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col justify-center p-8 lg:pr-12">
                      <div className="mb-4 flex items-start justify-between gap-4">
                        <h2 className="text-3xl font-bold uppercase tracking-tighter text-white md:text-4xl">{info.name}</h2>
                        <div className="flex shrink-0 items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1 text-primary">
                          <Users size={16} aria-hidden="true" />
                          <span className="text-xs font-bold uppercase italic">{label("upTo", { n: room.capacity })}</span>
                        </div>
                      </div>

                      <p className="mb-8 whitespace-pre-line text-lg font-light leading-relaxed text-zinc-300">{info.description}</p>

                      {room.services.length > 0 && (
                        <div className="mb-10">
                          <p className="mb-4 text-[10px] font-bold uppercase tracking-widest text-zinc-500">{label("amenities")}</p>
                          <ul className="grid grid-cols-2 gap-y-3">
                            {room.services.map((service) => (
                              <li key={service.id} className="flex items-center gap-2 text-zinc-400">
                                <CheckCircle2 size={14} className="shrink-0 text-primary" aria-hidden="true" />
                                <span className="text-xs uppercase tracking-tight">{translate(service, locale).name}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="flex flex-col justify-between gap-6 border-t border-white/5 pt-8 sm:flex-row sm:items-center">
                        {price !== null && (
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">{label("ratesStart")}</p>
                            <div className="flex items-baseline gap-2">
                              <span className="text-3xl font-black text-white">${formatCop(price, locale)}</span>
                              <span className="text-sm font-bold text-primary">{label("perNight")}</span>
                            </div>
                          </div>
                        )}
                        <BookButton roomId={room.id} className="inline-flex items-center justify-center rounded-2xl bg-primary px-8 py-4 font-bold text-black transition-all hover:brightness-110">
                          {label("bookNow")}
                        </BookButton>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <CmsSection cms={cms} id="rooms.why" className="rounded-t-[3rem] bg-zinc-900 px-6 py-20 text-white md:px-20">
        <div className="mx-auto grid max-w-7xl items-center gap-16 md:grid-cols-2">
          <div>
            <h2 className="mb-8 text-3xl font-bold">{cms.t("rooms.why.title")}</h2>
            <div className="grid grid-cols-1 gap-6">
              {cms.list("rooms.why.items").map((item, i) => (
                <div key={item.id} className="flex gap-4">
                  <div className="font-serif text-3xl italic text-primary">{String(i + 1).padStart(2, "0")}</div>
                  <div>
                    <h3 className="text-lg font-bold">{item.title}</h3>
                    <p className="text-sm text-zinc-400">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-inner">
            <ShieldCheck className="mb-4 text-primary" size={40} aria-hidden="true" />
            <h3 className="mb-4 text-xl font-bold italic">{cms.t("rooms.why.noteTitle")}</h3>
            <p className="text-sm italic leading-relaxed text-zinc-300">“{cms.t("rooms.why.noteText")}”</p>
          </div>
        </div>
      </CmsSection>
    </main>
  );
}

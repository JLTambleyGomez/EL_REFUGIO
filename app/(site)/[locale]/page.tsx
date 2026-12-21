import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, Info, Recycle, ShieldCheck } from "lucide-react";
import { isLocale, localizeHref } from "@/lib/i18n/config";
import { getCms } from "@/lib/cms/content";
import { buildMetadata } from "@/lib/cms/site";
import { CmsIcon } from "@/lib/cms/icons";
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
  return buildMetadata(await getCms(locale), "home", "/");
}

async function loadRooms() {
  try {
    return await getPublicRooms();
  } catch (error) {
    console.error("[home] no se pudieron cargar las habitaciones:", error);
    return [];
  }
}

export default async function Home({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const cms = await getCms(locale);
  const rooms = await loadRooms();
  const labels = (k: string, vars?: Record<string, string | number>) => cms.t(`site.labels.${k}`, vars);

  return (
    <div className="flex min-h-screen flex-col">
      {/* PORTADA */}
      <CmsSection
        cms={cms}
        id="home.hero"
        as="header"
        className="flex h-[100dvh] w-full items-center justify-center bg-zinc-900"
        innerClassName="px-6 text-center text-white max-w-5xl"
      >
        <span className="mb-8 inline-block rounded-full border border-primary/30 bg-primary/20 px-5 py-1.5 text-xs font-bold uppercase tracking-[0.3em] text-primary backdrop-blur-md">
          {cms.t("home.hero.badge")}
        </span>
        <h1 className="mb-8 text-4xl font-bold leading-none tracking-tighter md:text-7xl">{cms.t("home.hero.title")}</h1>
        <p className="mx-auto mb-12 max-w-2xl text-lg font-light italic text-zinc-200 md:text-2xl">
          “{cms.t("home.hero.subtitle")}”
        </p>
        <div className="flex flex-col items-center justify-center gap-4 md:flex-row">
          <BookButton className="scale-100 rounded-full bg-white px-10 py-4 font-bold text-zinc-900 shadow-2xl transition-all hover:scale-105 hover:bg-secondary hover:text-white">
            {cms.t("home.hero.cta")}
          </BookButton>
          <div className="flex items-center gap-2 rounded-full bg-black/20 px-4 py-2 text-xs uppercase tracking-widest text-zinc-300 backdrop-blur-sm">
            <ShieldCheck size={14} className="text-primary" aria-hidden="true" /> {cms.t("home.hero.safeBadge")}
          </div>
        </div>
      </CmsSection>

      {/* UBICACIÓN Y SEGURIDAD */}
      <CmsSection cms={cms} id="home.location" className="bg-[#000000e2] px-6 py-24 backdrop-blur-sm md:px-20">
        <div className="mx-auto grid max-w-7xl items-center gap-16 md:grid-cols-2">
          <div className="group relative h-[600px] overflow-hidden rounded-[3rem] shadow-2xl">
            <CmsImage
              src={cms.v("home.location.image")}
              alt={cms.t("home.location.imageBadge")}
              className="object-cover transition-transform duration-1000 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
            <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-transparent to-transparent p-10">
              <div className="mb-2 flex items-center gap-2 text-primary">
                <CmsIcon name="MapPin" size={20} />
                <span className="text-sm font-bold uppercase tracking-widest">{cms.t("home.location.imageBadge")}</span>
              </div>
              <p className="text-sm font-medium italic leading-relaxed text-white">“{cms.t("home.location.caption")}”</p>
            </div>
          </div>

          <div className="space-y-8">
            <h2 className="text-4xl font-bold uppercase leading-none tracking-tighter md:text-6xl">
              <RichText text={cms.t("home.location.title")} />
            </h2>
            <p className="text-lg leading-relaxed text-zinc-200">
              <RichText text={cms.t("home.location.text")} />
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {cms.list("home.location.tags").map((tag) => (
                <div key={tag.id} className="flex items-center gap-4 rounded-2xl border border-zinc-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
                  <div className="text-secondary"><CmsIcon name={tag.icon} size={22} /></div>
                  <span className="text-xs font-bold uppercase tracking-tighter text-zinc-800">{tag.text}</span>
                </div>
              ))}
            </div>

            <div className="relative rounded-[2rem] border border-zinc-100 bg-zinc-50 p-8 italic text-zinc-600">
              <Info className="absolute right-6 top-6 text-secondary opacity-20" size={40} aria-hidden="true" />
              “{cms.t("home.location.note")}”
            </div>
          </div>
        </div>

        {cms.list("home.location.attributes").length > 0 && (
          <div className="mx-auto mt-12 max-w-7xl border-t border-white/10 pt-12">
            <p className="mb-8 text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-100">
              {cms.t("home.location.attributesLabel")}
            </p>
            <div className="flex flex-wrap items-center gap-8 md:gap-12">
              {cms.list("home.location.attributes").map((a) => (
                <CmsImage key={a.id} src={a.image} alt={a.label} width={100} height={100} className="rounded-full" />
              ))}
            </div>
          </div>
        )}
      </CmsSection>

      {/* GALERÍA */}
      <CmsSection cms={cms} id="home.spaces" className="bg-[#000000e2] px-6 py-24 backdrop-blur-sm md:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <h2 className="mb-6 text-4xl font-bold uppercase tracking-tighter md:text-6xl">
              <RichText text={cms.t("home.spaces.title")} />
            </h2>
            <p className="mx-auto max-w-2xl text-zinc-100">
              <RichText text={cms.t("home.spaces.text")} />
            </p>
          </div>
          <div className="grid h-[800px] grid-cols-1 gap-6 md:h-[600px] md:grid-cols-4">
            {cms.list("home.spaces.items").map((item) => (
              <div
                key={item.id}
                className={`group relative overflow-hidden rounded-[2rem] shadow-lg ${item.span === "md:col-span-2" ? "md:col-span-2" : "md:col-span-1"}`}
              >
                <CmsImage
                  src={item.image}
                  alt={item.title}
                  className="object-cover transition-transform duration-1000 group-hover:scale-110"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-transparent to-transparent p-8 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                  <h3 className="text-xl font-bold text-white">{item.title}</h3>
                  <p className="text-sm text-zinc-300">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CmsSection>

      {/* SERVICIOS BOUTIQUE */}
      <CmsSection cms={cms} id="home.services" className="bg-[#000000e2] px-6 py-24 backdrop-blur-sm md:px-20">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <h2 className="mb-6 text-4xl font-bold uppercase tracking-tighter md:text-6xl">
            <RichText text={cms.t("home.services.title")} />
          </h2>
          <p className="text-lg leading-relaxed text-zinc-300">{cms.t("home.services.text")}</p>
        </div>
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
          {cms.list("home.services.cards").map((card) => (
            <div key={card.id} className="group rounded-[2.5rem] border border-white/5 bg-zinc-900/40 p-4 transition-all duration-500 hover:bg-zinc-800/50">
              <div className="relative mb-6 h-64 w-full overflow-hidden rounded-[2rem] border border-white/10">
                <CmsImage
                  src={card.image}
                  alt={card.title}
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/60 via-transparent to-transparent" />
              </div>
              <div className="space-y-3 px-4 pb-6">
                <h3 className="text-2xl font-bold uppercase tracking-tighter text-white transition-colors group-hover:text-primary">
                  {card.title}
                </h3>
                <p className="line-clamp-3 text-sm leading-relaxed text-zinc-400">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </CmsSection>

      {/* PREMIOS */}
      <CmsSection cms={cms} id="home.awards" className="bg-zinc-950 py-20 text-center text-white">
        <div className="mx-auto max-w-4xl px-6">
          <CmsImage src={cms.v("home.awards.image")} alt="" width={100} height={100} className="mx-auto mb-8" />
          <h3 className="mb-8 font-serif text-3xl font-bold italic md:text-4xl">“{cms.t("home.awards.quote")}”</h3>
          <div className="flex flex-wrap justify-center gap-6 opacity-70">
            {cms.list("home.awards.chips").map((chip) => (
              <span key={chip.id} className="rounded-full border border-white/20 px-6 py-2 text-xs font-bold uppercase tracking-widest">
                {chip.text}
              </span>
            ))}
          </div>
        </div>
      </CmsSection>

      {/* HABITACIONES */}
      <CmsSection cms={cms} id="home.rooms" className="bg-zinc-950 px-6 py-32 md:px-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="mb-4 block text-xs font-bold uppercase tracking-[0.3em] text-primary">{cms.t("home.rooms.kicker")}</span>
              <h2 className="mb-4 text-5xl font-bold uppercase leading-[0.9] tracking-tighter text-white md:text-7xl">
                <RichText text={cms.t("home.rooms.title")} />
              </h2>
              <p className="max-w-md text-lg font-light leading-relaxed text-zinc-400">{cms.t("home.rooms.text")}</p>
            </div>
            <Link
              href={`/${locale}/rooms`}
              className="group/btn flex items-center gap-4 rounded-2xl bg-white px-8 py-5 text-xs font-black uppercase tracking-widest text-black shadow-2xl transition-all hover:scale-105 hover:bg-primary active:scale-95"
            >
              {cms.t("home.rooms.button")}
              <span className="rounded-full bg-black p-1 text-white transition-transform group-hover/btn:translate-x-1">
                <ArrowRight size={16} />
              </span>
            </Link>
          </div>

          {rooms.length === 0 ? (
            <p className="py-16 text-center text-zinc-500">{labels("noRooms")}</p>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {rooms.slice(0, 3).map((room) => {
                const info = translate(room, locale);
                const price = minPrice(room.prices);
                return (
                  <Link
                    href={`/${locale}/rooms`}
                    key={room.id}
                    className="group relative overflow-hidden rounded-[3rem] border border-white/5 bg-zinc-900/40 transition-all duration-700 hover:border-primary/30"
                  >
                    <div className="relative h-96 w-full overflow-hidden">
                      {room.images[0] && (
                        <CmsImage
                          src={room.images[0]}
                          alt={info.name}
                          className="object-cover transition-transform duration-1000 group-hover:scale-110"
                          sizes="(max-width: 768px) 100vw, 33vw"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
                      <div className="absolute inset-x-8 bottom-8">
                        <div className="mb-3 flex items-center gap-2">
                          <div className="h-px w-8 bg-primary" />
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">
                            {labels("upTo", { n: room.capacity })}
                          </span>
                        </div>
                        <h3 className="mb-2 text-3xl font-bold uppercase leading-none tracking-tighter text-white">{info.name}</h3>
                        {price !== null && (
                          <p className="font-mono text-xs text-zinc-300">
                            {labels("ratesStart")} ${formatCop(price, locale)} COP
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="absolute inset-0 flex translate-y-full flex-col items-center justify-center bg-primary p-8 transition-transform duration-500 ease-in-out group-hover:translate-y-0">
                      <p className="mb-4 text-center text-xl font-black uppercase tracking-tighter text-black">
                        <RichText text={cms.t("home.rooms.hover")} />
                      </p>
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-black">
                        <ArrowRight size={24} className="text-black" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </CmsSection>

      {/* LLAMADO FINAL */}
      <CmsSection cms={cms} id="home.cta" className="bg-[#a97411] px-6 py-24 text-center">
        <div className="relative mx-auto max-w-4xl rounded-[4rem] border border-zinc-100 bg-black p-12 md:p-24">
          <Recycle className="absolute -left-10 -top-10 text-secondary/20" size={120} aria-hidden="true" />
          <h2 className="mb-6 text-4xl font-bold tracking-tight text-white md:text-6xl">
            <RichText text={cms.t("home.cta.title")} />
          </h2>
          <p className="mb-10 text-xl leading-relaxed text-zinc-400">{cms.t("home.cta.text")}</p>
          <Link
            href={localizeHref(locale, cms.v("home.cta.href") || "/rooms")}
            className="inline-flex items-center gap-4 rounded-2xl bg-white px-8 py-5 text-xs font-black uppercase tracking-widest text-black shadow-2xl transition-all hover:scale-105 hover:bg-primary active:scale-95"
          >
            {cms.t("home.cta.button")}
          </Link>
        </div>
      </CmsSection>
    </div>
  );
}

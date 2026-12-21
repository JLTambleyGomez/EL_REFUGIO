import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { isLocale } from "@/lib/i18n/config";
import { getCms } from "@/lib/cms/content";
import { buildMetadata, jsonLdString } from "@/lib/cms/site";
import { CmsIcon } from "@/lib/cms/icons";
import CmsSection from "@/app/components/CmsSection";
import { CmsImage } from "@/app/components/CmsMedia";
import RichText from "@/app/components/RichText";

type Props = { params: Promise<{ locale: string }> };

export { generateStaticParams } from "@/lib/i18n/params";
export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return buildMetadata(await getCms(locale), "services", "/services");
}

const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);

export default async function ServicesPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const cms = await getCms(locale);
  const blocks = cms.list("services.blocks.items");

  const servicesSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Boutique Hotel Services",
    provider: { "@type": "Hotel", name: cms.t("site.brand.legalName") },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: cms.t("services.header.kicker"),
      itemListElement: blocks.map((b) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: b.title, description: b.text },
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(servicesSchema) }} />

      <main className="min-h-screen bg-[#000000e2] pt-24 backdrop-blur-sm">
        <CmsSection cms={cms} id="services.header" className="bg-zinc-900 px-6 py-24 text-center text-white" innerClassName="mx-auto max-w-4xl">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">{cms.t("services.header.kicker")}</span>
          <h1 className="mb-6 mt-4 text-5xl font-bold tracking-tighter md:text-7xl">
            <RichText text={cms.t("services.header.title")} />
          </h1>
          <p className="text-xl font-light italic text-zinc-300">“{cms.t("services.header.quote")}”</p>
        </CmsSection>

        <CmsSection cms={cms} id="services.blocks" className="px-6 py-24 md:px-20 lg:px-40">
          <div className="grid gap-20">
            {blocks.map((b, i) => {
              const bullets = lines(b.bullets);
              const chips = lines(b.chips);
              const imageFirst = i % 2 === 1;
              return (
                <div key={b.id} className="grid items-center gap-12 md:grid-cols-2">
                  <div className={imageFirst ? "md:order-2" : ""}>
                    <div className="mb-4 flex items-center gap-3 text-primary">
                      <CmsIcon name={b.icon} size={28} />
                      <span className="text-sm font-bold uppercase tracking-widest">{b.kicker}</span>
                    </div>
                    <h2 className="mb-6 text-4xl font-bold italic">{b.title}</h2>
                    <p className="mb-6 text-lg leading-relaxed text-zinc-200">{b.text}</p>
                    {bullets.length > 0 && (
                      <ul className="space-y-3">
                        {bullets.map((line) => (
                          <li key={line} className="flex items-center gap-2 font-medium text-zinc-400">
                            <Sparkles size={16} className="text-primary" aria-hidden="true" /> {line}
                          </li>
                        ))}
                      </ul>
                    )}
                    {b.quote && (
                      <blockquote className="rounded-2xl border-l-4 border-primary bg-zinc-50 p-6 italic text-black">“{b.quote}”</blockquote>
                    )}
                    {chips.length > 0 && (
                      <div className="flex flex-wrap gap-4">
                        {chips.map((line) => (
                          <span key={line} className="rounded-full bg-green-50 px-4 py-2 text-sm font-bold text-green-800">{line}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className={`relative h-[450px] overflow-hidden rounded-[3rem] shadow-2xl ${imageFirst ? "md:order-1" : ""}`}>
                    <CmsImage src={b.image} alt={b.title} className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
                  </div>
                </div>
              );
            })}
          </div>
        </CmsSection>

        <CmsSection cms={cms} id="services.safety" className="px-6 py-16 text-center">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-4 text-2xl font-bold text-accent">{cms.t("services.safety.title")}</h2>
            <p className="text-zinc-200">{cms.t("services.safety.text")}</p>
          </div>
        </CmsSection>
      </main>
    </>
  );
}

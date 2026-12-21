import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale, localizeHref } from "@/lib/i18n/config";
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
  return buildMetadata(await getCms(locale), "purpose", "/purpose");
}

export default async function PurposePage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const cms = await getCms(locale);

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: cms.t("site.brand.legalName"),
    slogan: cms.t("home.hero.badge"),
    description: cms.t("purpose.hero.quote"),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(organizationSchema) }} />

      <main className="min-h-screen bg-black pt-24">
        <CmsSection cms={cms} id="purpose.hero" className="bg-zinc-50 px-6 py-20 md:px-20 lg:px-40">
          <div className="max-w-4xl">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-secondary">
              <CmsIcon name={cms.v("purpose.hero.badgeIcon")} size={16} /> {cms.t("purpose.hero.badge")}
            </span>
            <h1 className="mb-8 mt-4 text-5xl font-bold uppercase tracking-tighter text-slate-800 md:text-7xl">
              <RichText text={cms.t("purpose.hero.title")} />
            </h1>
            <p className="text-2xl font-light leading-relaxed text-zinc-600">“{cms.t("purpose.hero.quote")}”</p>
          </div>
        </CmsSection>

        <CmsSection cms={cms} id="purpose.pillars" className="px-6 py-24 md:px-20 lg:px-40">
          <div className="grid gap-12 md:grid-cols-3">
            {cms.list("purpose.pillars.items").map((p) => (
              <div key={p.id} className="space-y-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700">
                  <CmsIcon name={p.icon} size={30} />
                </div>
                <h2 className="text-2xl font-bold uppercase tracking-tighter">{p.title}</h2>
                <p className="leading-relaxed text-zinc-400">{p.text}</p>
              </div>
            ))}
          </div>
        </CmsSection>

        <CmsSection cms={cms} id="purpose.impact" className="overflow-hidden bg-zinc-900 py-20 text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 md:grid-cols-2">
            <div className="relative h-[600px] overflow-hidden rounded-[3rem]">
              <CmsImage src={cms.v("purpose.impact.image")} alt={cms.t("purpose.impact.title")} className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
            </div>
            <div>
              <h2 className="mb-8 font-serif text-4xl font-bold italic text-primary">{cms.t("purpose.impact.title")}</h2>
              <div className="space-y-8">
                {cms.list("purpose.impact.items").map((item) => (
                  <div key={item.id} className="border-l-2 border-primary pl-6">
                    <h3 className="mb-2 text-xl font-bold">{item.title}</h3>
                    <p className="text-zinc-400">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CmsSection>

        <CmsSection cms={cms} id="purpose.cta" className="px-6 py-24 text-center">
          <div className="mx-auto max-w-4xl rounded-[3rem] border border-green-100 bg-green-50 p-12">
            <CmsIcon name={cms.v("purpose.cta.icon")} size={48} className="mx-auto mb-6 text-secondary" />
            <h2 className="mb-4 text-3xl font-bold italic text-yellow-500">{cms.t("purpose.cta.title")}</h2>
            <p className="mb-8 text-zinc-600">{cms.t("purpose.cta.text")}</p>
            <Link
              href={localizeHref(locale, cms.v("purpose.cta.href") || "/rooms")}
              className="inline-block rounded-full bg-yellow-400 px-10 py-4 font-bold text-black shadow-lg transition-all hover:bg-yellow-500"
            >
              {cms.t("purpose.cta.button")}
            </Link>
          </div>
        </CmsSection>
      </main>
    </>
  );
}

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Instagram, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { isLocale } from "@/lib/i18n/config";
import { getCms } from "@/lib/cms/content";
import { buildMetadata, jsonLdString } from "@/lib/cms/site";
import CmsSection from "@/app/components/CmsSection";
import RichText from "@/app/components/RichText";
import ContactForm from "./ContactForm";

type Props = { params: Promise<{ locale: string }> };

export { generateStaticParams } from "@/lib/i18n/params";
export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return buildMetadata(await getCms(locale), "contact", "/contact");
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const cms = await getCms(locale);
  const phone = cms.t("site.brand.phone");
  const whatsapp = cms.t("site.brand.whatsapp").replace(/\D/g, "");
  const email = cms.t("site.brand.email");
  const instagram = cms.t("site.brand.instagram");

  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    mainEntity: {
      "@type": "Hotel",
      name: cms.t("site.brand.legalName"),
      telephone: phone.replace(/[^\d+]/g, ""),
      email,
      address: {
        "@type": "PostalAddress",
        streetAddress: cms.t("site.brand.streetAddress"),
        addressLocality: "Leticia",
        addressRegion: "Amazonas",
        addressCountry: "CO",
      },
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(contactSchema) }} />

      <main className="min-h-screen bg-white pt-24">
        <CmsSection cms={cms} id="contact.header" className="border-b border-zinc-100 bg-zinc-50 px-6 py-20">
          <div className="mx-auto max-w-7xl text-center">
            <h1 className="mb-4 text-5xl font-bold uppercase tracking-tighter text-zinc-900 md:text-7xl">
              <RichText text={cms.t("contact.header.title")} />
            </h1>
            <p className="mx-auto max-w-xl text-zinc-500">{cms.t("contact.header.text")}</p>
          </div>
        </CmsSection>

        <div className="grid lg:grid-cols-2">
          <CmsSection cms={cms} id="contact.info" className="bg-white px-6 py-24 md:px-20 lg:pl-40 lg:pr-20">
            <h2 className="mb-8 text-3xl font-bold">{cms.t("contact.info.heading")}</h2>
            <div className="grid gap-8">
              {phone && (
                <a href={whatsapp ? `https://wa.me/${whatsapp}` : `tel:${phone.replace(/[^\d+]/g, "")}`} className="group flex items-start gap-4">
                  <div className="rounded-2xl bg-green-100 p-4 text-green-700 transition-all group-hover:bg-secondary group-hover:text-white">
                    <Phone size={24} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400">{cms.t("contact.info.phoneLabel")}</h3>
                    <p className="text-xl font-medium">{phone}</p>
                  </div>
                </a>
              )}
              {email && (
                <a href={`mailto:${email}`} className="group flex items-start gap-4">
                  <div className="rounded-2xl bg-green-100 p-4 text-green-700 transition-all group-hover:bg-secondary group-hover:text-white">
                    <Mail size={24} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400">{cms.t("contact.info.emailLabel")}</h3>
                    <p className="break-all text-xl font-medium">{email}</p>
                  </div>
                </a>
              )}
              <div className="flex items-start gap-4">
                <div className="rounded-2xl bg-zinc-100 p-4 text-zinc-700"><MapPin size={24} /></div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400">{cms.t("contact.info.locationLabel")}</h3>
                  <p className="text-xl font-medium">{cms.t("site.brand.address")}</p>
                  <p className="mt-1 text-sm italic text-zinc-500">{cms.t("contact.info.locationNote")}</p>
                </div>
              </div>
            </div>

            {instagram && (
              <div className="mt-12 border-t border-zinc-100 pt-8">
                <h3 className="mb-6 text-sm font-bold uppercase tracking-widest text-zinc-400">{cms.t("contact.info.followLabel")}</h3>
                <a
                  href={`https://instagram.com/${instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 font-bold text-zinc-900 transition-colors hover:text-secondary"
                >
                  <Instagram size={24} /> @{instagram}
                </a>
              </div>
            )}
          </CmsSection>

          <CmsSection cms={cms} id="contact.form" className="overflow-hidden bg-zinc-900 px-6 py-24 text-white md:px-20 lg:pl-20 lg:pr-40">
            <MessageSquare className="mb-6 text-primary" size={40} aria-hidden="true" />
            <h2 className="mb-6 text-3xl font-bold italic">{cms.t("contact.form.title")}</h2>
            <p className="mb-8 text-zinc-400">{cms.t("contact.form.text")}</p>
            <ContactForm
              locale={locale}
              labels={{
                name: cms.t("contact.form.namePlaceholder"),
                email: cms.t("contact.form.emailPlaceholder"),
                message: cms.t("contact.form.messagePlaceholder"),
                button: cms.t("contact.form.button"),
                sending: cms.t("contact.form.sending"),
                success: cms.t("contact.form.success"),
                error: cms.t("contact.form.error"),
              }}
            />
          </CmsSection>
        </div>
      </main>
    </>
  );
}

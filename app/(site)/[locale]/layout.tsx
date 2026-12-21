import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales, ogLocales } from "@/lib/i18n/config";
import { getCms } from "@/lib/cms/content";
import { fontVariablesClass } from "@/lib/cms/fonts";
import { hotelJsonLd, jsonLdString, languageAlternates, pageUrl, themeStyle } from "@/lib/cms/site";
import { siteUrl } from "@/lib/seo";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import { BookingProvider } from "@/app/components/BookingModal";
import { getPublicRooms, translate } from "@/lib/catalog";

import "../../globals.css";

export const revalidate = 3600;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = { themeColor: "#18181b", width: "device-width", initialScale: 1 };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const cms = await getCms(locale);
  const title = cms.t("site.seo.metaTitle");
  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s | ${cms.t("site.brand.legalName")}` },
    description: cms.t("site.seo.metaDescription"),
    alternates: { canonical: pageUrl(locale, "/"), languages: languageAlternates("/") },
    openGraph: { siteName: cms.t("site.brand.legalName"), locale: ogLocales[locale], type: "website" },
    icons: { icon: "/favicon.ico" },
    robots: { index: true, follow: true },
  };
}

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const cms = await getCms(locale);
  const rooms = await getPublicRooms().catch((error) => {
    console.error("[layout] no se pudieron cargar las habitaciones:", error);
    return [];
  });
  const navStyle = cms.style("site.navbar");
  const footerStyle = cms.style("site.footer");

  return (
    <html lang={locale} className={fontVariablesClass}>
      <body className="antialiased font-sans" style={themeStyle(cms)}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(hotelJsonLd(cms)) }} />
        <BookingProvider
          locale={locale}
          rooms={rooms.map((r) => ({ id: r.id, name: translate(r, locale).name, capacity: r.capacity, prices: r.prices }))}
          content={{
            title: cms.t("site.booking.title"),
            subtitle: cms.t("site.booking.subtitle"),
            platforms: cms.list("site.booking.platforms").map((p) => ({ id: p.id, name: p.name, logo: p.logo, url: p.url })),
            directButton: cms.t("site.booking.directButton"),
            directHref: cms.v("site.booking.directHref"),
            note: cms.t("site.booking.note"),
          }}
        >
          {!navStyle.hidden && (
            <Navbar
              locale={locale}
              brandName={cms.t("site.brand.name")}
              logo={cms.v("site.brand.logo")}
              links={cms.list("site.navbar.links").map((l) => ({ id: l.id, label: l.label, href: l.href }))}
              cta={cms.t("site.navbar.cta")}
              languageLabel={cms.t("site.labels.languageLabel")}
              scrolledBg={navStyle.bgColor}
              textColor={navStyle.textColor}
            />
          )}
          <div id="top">{children}</div>
          {!footerStyle.hidden && <Footer cms={cms} />}
        </BookingProvider>
      </body>
    </html>
  );
}

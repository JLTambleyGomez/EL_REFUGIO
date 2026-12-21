import Link from "next/link";
import { Instagram, Mail, Phone, MapPin, Leaf } from "lucide-react";
import type { Cms } from "@/lib/cms/content";
import { localizeHref } from "@/lib/i18n/config";
import CmsSection from "./CmsSection";

const isExternal = (href: string) => /^https?:/i.test(href);

export default function Footer({ cms }: { cms: Cms }) {
  const locale = cms.locale;
  const phone = cms.t("site.brand.phone");
  const email = cms.t("site.brand.email");
  const instagram = cms.t("site.brand.instagram");
  const travelHref = cms.v("site.footer.travelHref");
  const legal = cms.list("site.footer.legal");

  return (
    <CmsSection
      cms={cms}
      id="site.footer"
      as="footer"
      className="border-t border-white/5 bg-zinc-950 px-6 py-20 text-zinc-400"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 md:grid-cols-4">
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <Leaf className="text-primary" size={24} aria-hidden="true" />
            <span className="text-xl font-bold uppercase tracking-tighter text-white">{cms.t("site.brand.name")}</span>
          </div>
          <p className="text-sm leading-relaxed">{cms.t("site.footer.description")}</p>
          {instagram && (
            <div className="flex gap-4">
              <a
                href={`https://instagram.com/${instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="transition-colors hover:text-primary"
              >
                <Instagram size={20} />
              </a>
            </div>
          )}
        </div>

        <div>
          <h4 className="mb-6 text-sm font-bold uppercase tracking-widest text-white">{cms.t("site.footer.navTitle")}</h4>
          <ul className="space-y-4 text-sm">
            {cms.list("site.footer.navLinks").map((l) => (
              <li key={l.id}>
                <Link href={localizeHref(locale, l.href)} className="transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-6 text-sm font-bold uppercase tracking-widest text-white">{cms.t("site.footer.contactTitle")}</h4>
          <ul className="space-y-4 text-sm">
            {phone && (
              <li className="flex items-center gap-3">
                <Phone size={16} className="text-primary" aria-hidden="true" />
                <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="hover:text-white">{phone}</a>
              </li>
            )}
            {email && (
              <li className="flex items-center gap-3">
                <Mail size={16} className="text-primary" aria-hidden="true" />
                <a href={`mailto:${email}`} className="break-all hover:text-white">{email}</a>
              </li>
            )}
            <li className="flex items-center gap-3">
              <MapPin size={16} className="text-primary" aria-hidden="true" />
              <span>{cms.t("site.brand.address")}</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-6 text-sm font-bold uppercase tracking-widest text-white">{cms.t("site.footer.travelTitle")}</h4>
          <p className="mb-4 text-xs">{cms.t("site.footer.travelText")}</p>
          {travelHref && (
            <a
              href={isExternal(travelHref) ? travelHref : localizeHref(locale, travelHref)}
              target={isExternal(travelHref) ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="block w-full rounded-xl border border-white/10 bg-white/5 py-3 text-center text-xs font-bold text-white transition-all hover:bg-white/10"
            >
              {cms.t("site.footer.travelButton")}
            </a>
          )}
        </div>
      </div>

      <div className="mx-auto mt-20 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-white/5 pt-8 text-[10px] uppercase tracking-widest md:flex-row">
        <p>{cms.t("site.footer.copyright")}</p>
        {legal.length > 0 && (
          <div className="flex gap-6">
            {legal.map((l) => (
              <Link key={l.id} href={localizeHref(locale, l.href)} className="hover:text-white">
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </CmsSection>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { localizeHref, type Locale } from "@/lib/i18n/config";
import { CmsImage } from "./CmsMedia";
import LanguageSwitcher from "./LanguageSwitcher";
import { BookButton } from "./BookingModal";

interface NavbarProps {
  locale: Locale;
  brandName: string;
  logo: string;
  links: Array<{ id: string; label: string; href: string }>;
  cta: string;
  languageLabel: string;
  scrolledBg?: string;
  textColor?: string;
}

export default function Navbar({ locale, brandName, logo, links, cta, languageLabel, scrolledBg, textColor }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  // El menú móvil se cierra solo al navegar: se recuerda en qué ruta se abrió.
  const pathname = usePathname();
  const [menuOpenAt, setMenuOpenAt] = useState<string | null>(null);
  const menuOpen = menuOpenAt === pathname;

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkColor = textColor ? { color: textColor } : undefined;
  const isActive = (href: string) => {
    const target = localizeHref(locale, href);
    return target.startsWith("/") && (pathname === target || (target !== `/${locale}` && pathname?.startsWith(`${target}/`)));
  };

  return (
    <nav
      className={`fixed z-50 w-full transition-all duration-300 ${
        // Solo la portada (con foto de fondo) deja el menú transparente; en las demás páginas el encabezado puede ser claro.
        isScrolled || menuOpen || pathname !== `/${locale}` ? "bg-black/80 py-4 shadow-sm backdrop-blur-md" : "bg-transparent py-6"
      }`}
      style={isScrolled && scrolledBg ? { backgroundColor: scrolledBg } : undefined}
      aria-label="Principal"
    >
      <div className="mx-auto flex h-10 max-w-7xl items-center justify-between gap-4 px-6">
        <Link href={`/${locale}`} className="flex items-center gap-2" style={linkColor}>
          {logo && <CmsImage src={logo} alt={brandName} width={100} height={30} className="h-auto w-[100px]" priority />}
          <span className="text-xl font-bold tracking-tighter text-white" style={linkColor}>
            {brandName}
          </span>
        </Link>

        <div className="hidden items-center gap-6 lg:gap-8 md:flex">
          {links.map((link) => (
            <Link
              key={link.id}
              href={localizeHref(locale, link.href)}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                isActive(link.href) ? "text-primary" : "text-zinc-100"
              }`}
              style={isActive(link.href) ? undefined : linkColor}
            >
              {link.label}
            </Link>
          ))}
          <LanguageSwitcher locale={locale} label={languageLabel} />
          <BookButton className="rounded-full bg-secondary px-5 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:brightness-110">
            {cta}
          </BookButton>
        </div>

        <div className="flex items-center gap-3 md:hidden">
          <LanguageSwitcher locale={locale} label={languageLabel} />
          <button
            type="button"
            onClick={() => setMenuOpenAt(menuOpen ? null : pathname)}
            aria-expanded={menuOpen}
            aria-label="Menu"
            className="text-white"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="absolute left-0 top-full flex w-full flex-col gap-1 border-t border-white/10 bg-zinc-950/95 p-6 shadow-xl backdrop-blur-md md:hidden">
          {links.map((link) => (
            <Link
              key={link.id}
              href={localizeHref(locale, link.href)}
              className={`border-b border-white/5 py-3 font-medium ${isActive(link.href) ? "text-primary" : "text-zinc-200"}`}
            >
              {link.label}
            </Link>
          ))}
          <BookButton className="mt-3 w-full rounded-xl bg-secondary py-3 font-bold text-white">{cta}</BookButton>
        </div>
      )}
    </nav>
  );
}

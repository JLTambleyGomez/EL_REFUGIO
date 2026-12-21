"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, ChevronDown } from "lucide-react";
import { localeNames, locales, type Locale } from "@/lib/i18n/config";

/** Cambia el idioma conservando la página actual. */
export default function LanguageSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() || `/${locale}`;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Ruta sin el prefijo de idioma, ej. /en/rooms -> /rooms
  const rest = pathname.replace(new RegExp(`^/(${locales.join("|")})(?=/|$)`), "") || "";

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        className="flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-zinc-100 transition-colors hover:border-white/50"
      >
        <Globe size={14} aria-hidden="true" />
        {locale}
        <ChevronDown size={12} aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className="absolute right-0 top-full z-50 mt-2 min-w-40 overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/95 py-1 shadow-2xl backdrop-blur-md"
        >
          {locales.map((code) => (
            <li key={code} role="option" aria-selected={code === locale}>
              <Link
                href={`/${code}${rest}`}
                hrefLang={code}
                lang={code}
                onClick={() => setOpen(false)}
                className={`flex items-center justify-between px-4 py-2.5 text-sm transition-colors hover:bg-white/10 ${
                  code === locale ? "font-bold text-primary" : "text-zinc-200"
                }`}
              >
                {localeNames[code]}
                <span className="text-[10px] uppercase tracking-widest text-zinc-500">{code}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

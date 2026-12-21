"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { defaultLocale, isLocale } from "@/lib/i18n/config";

type Texts = Record<string, { title: string; text: string; back: string }>;

export default function NotFoundView({ texts }: { texts: Texts }) {
  const first = usePathname()?.split("/")[1];
  const locale = isLocale(first) ? first : defaultLocale;
  const t = texts[locale];

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="mb-4 text-sm font-bold uppercase tracking-[0.3em] text-primary">404</p>
      <h1 className="mb-4 text-4xl font-bold tracking-tighter text-white md:text-6xl">{t.title}</h1>
      <p className="mb-10 max-w-md text-zinc-400">{t.text}</p>
      <Link href={`/${locale}`} className="rounded-full bg-white px-8 py-3 font-bold text-black transition-colors hover:bg-primary">
        {t.back}
      </Link>
    </main>
  );
}

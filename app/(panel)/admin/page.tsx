import Link from "next/link";
import { BedDouble, Globe2, Image as ImageIcon, Mail, Palette, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import { pages } from "@/lib/cms/registry";
import { locales, localeNames } from "@/lib/i18n/config";

export default async function AdminHome() {
  await requireAdminPage();

  const [rooms, activeRooms, services, unread, edited] = await Promise.all([
    prisma.room.count(),
    prisma.room.count({ where: { active: true } }),
    prisma.service.count(),
    prisma.inquiry.count({ where: { read: false } }),
    prisma.contentEntry.count(),
  ]).catch(() => [0, 0, 0, 0, 0] as const);

  const stat = "rounded-2xl border border-white/10 bg-zinc-900/60 p-5";
  const card = "group flex items-start gap-4 rounded-2xl border border-white/10 bg-zinc-900/60 p-5 transition-colors hover:border-lime-500/40";

  return (
    <div className="mx-auto max-w-5xl space-y-10 p-6 md:p-10">
      <header>
        <h1 className="text-3xl font-bold">Panel de administración</h1>
        <p className="mt-2 max-w-2xl text-zinc-400">
          Todo lo que ves en el sitio se edita desde aquí: textos en {locales.length} idiomas ({locales.map((l) => localeNames[l]).join(", ")}),
          imágenes, videos, colores y fuentes de cada sección.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4" aria-label="Resumen">
        <div className={stat}><p className="text-3xl font-black text-lime-400">{activeRooms}<span className="text-lg text-zinc-600">/{rooms}</span></p><p className="mt-1 text-xs text-zinc-500">Habitaciones visibles</p></div>
        <div className={stat}><p className="text-3xl font-black text-lime-400">{services}</p><p className="mt-1 text-xs text-zinc-500">Servicios y extras</p></div>
        <div className={stat}><p className="text-3xl font-black text-lime-400">{unread}</p><p className="mt-1 text-xs text-zinc-500">Mensajes sin leer</p></div>
        <div className={stat}><p className="text-3xl font-black text-lime-400">{edited}</p><p className="mt-1 text-xs text-zinc-500">Campos personalizados</p></div>
      </section>

      <section>
        <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-zinc-500">Editar páginas</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {pages.filter((p) => p.id !== "site").map((p) => (
            <Link key={p.id} href={`/admin/content/${p.id}`} className={card}>
              <Palette className="mt-0.5 text-lime-400" size={20} />
              <div>
                <p className="font-semibold group-hover:text-lime-300">{p.label}</p>
                <p className="text-xs text-zinc-500">{p.sections.length} secciones editables</p>
              </div>
            </Link>
          ))}
          <Link href="/admin/content/site" className={card}>
            <Globe2 className="mt-0.5 text-lime-400" size={20} />
            <div>
              <p className="font-semibold group-hover:text-lime-300">Sitio completo</p>
              <p className="text-xs text-zinc-500">Colores, fuentes, logo, menú, pie de página, contacto y reservas</p>
            </div>
          </Link>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-sm font-bold uppercase tracking-widest text-zinc-500">Catálogo y herramientas</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Link href="/admin/rooms" className={card}><BedDouble className="mt-0.5 text-lime-400" size={20} /><div><p className="font-semibold group-hover:text-lime-300">Habitaciones</p><p className="text-xs text-zinc-500">Fotos, precios, capacidad y traducciones</p></div></Link>
          <Link href="/admin/services" className={card}><Sparkles className="mt-0.5 text-lime-400" size={20} /><div><p className="font-semibold group-hover:text-lime-300">Servicios y extras</p><p className="text-xs text-zinc-500">Con precio o incluidos, y en qué habitaciones</p></div></Link>
          <Link href="/admin/messages" className={card}><Mail className="mt-0.5 text-lime-400" size={20} /><div><p className="font-semibold group-hover:text-lime-300">Mensajes recibidos</p><p className="text-xs text-zinc-500">Consultas del formulario de contacto</p></div></Link>
          <Link href="/admin/media" className={card}><ImageIcon className="mt-0.5 text-lime-400" size={20} /><div><p className="font-semibold group-hover:text-lime-300">Biblioteca de medios</p><p className="text-xs text-zinc-500">Imágenes y videos subidos</p></div></Link>
        </div>
      </section>
    </div>
  );
}

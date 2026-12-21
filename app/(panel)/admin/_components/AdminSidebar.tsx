"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "next-auth/react";
import { BedDouble, CalendarDays, Ticket, ExternalLink, Globe2, Image as ImageIcon, KeyRound, LayoutDashboard, LogOut, Mail, Menu, Palette, Sparkles, X } from "lucide-react";

interface Props {
  userName: string;
  unread: number;
  pages: Array<{ id: string; label: string }>;
}

export default function AdminSidebar({ userName, unread, pages }: Props) {
  const pathname = usePathname();
  // El menú móvil se cierra solo al cambiar de página: se recuerda en qué ruta se abrió.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;

  const item = (href: string, label: string, icon: React.ReactNode, badge?: number) => {
    const active = href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
          active ? "bg-lime-500/15 font-semibold text-lime-300" : "text-zinc-400 hover:bg-white/5 hover:text-white"
        }`}
      >
        {icon}
        <span className="flex-1 truncate">{label}</span>
        {!!badge && <span className="rounded-full bg-lime-500 px-1.5 text-[10px] font-bold text-black">{badge}</span>}
      </Link>
    );
  };

  const group = (title: string) => (
    <p className="px-3 pb-1 pt-5 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600">{title}</p>
  );

  const nav = (
    <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Panel">
      {item("/admin", "Resumen", <LayoutDashboard size={16} />)}

      {group("Contenido de páginas")}
      {pages.filter((p) => p.id !== "site").map((p) => item(`/admin/content/${p.id}`, p.label, <Palette size={16} />))}

      {group("Sitio completo")}
      {item("/admin/content/site", "Marca, menú, pie y colores", <Globe2 size={16} />)}

      {group("Catálogo")}
      {item("/admin/rooms", "Habitaciones", <BedDouble size={16} />)}
      {item("/admin/services", "Servicios y extras", <Sparkles size={16} />)}

      {group("Reservas")}
      {item("/admin/bookings", "Reservas", <Ticket size={16} />)}
      {item("/admin/calendars", "Calendarios y disponibilidad", <CalendarDays size={16} />)}

      {group("Herramientas")}
      {item("/admin/messages", "Mensajes recibidos", <Mail size={16} />, unread)}
      {item("/admin/media", "Biblioteca de medios", <ImageIcon size={16} />)}
      {item("/admin/account", "Mi cuenta", <KeyRound size={16} />)}
    </nav>
  );

  const footer = (
    <div className="space-y-2 border-t border-white/10 p-3">
      <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-400 hover:bg-white/5 hover:text-white">
        <ExternalLink size={16} /> Ver el sitio
      </a>
      <div className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
        <span className="truncate text-xs text-zinc-400" title={userName}>{userName}</span>
        <button type="button" onClick={() => signOut({ callbackUrl: "/login" })} title="Cerrar sesión" aria-label="Cerrar sesión" className="text-zinc-400 hover:text-red-400">
          <LogOut size={16} />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Barra móvil */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/10 bg-zinc-950 px-4 md:hidden">
        <span className="font-bold tracking-tight">El Refugio · Panel</span>
        <button type="button" onClick={() => setOpenAt(open ? null : pathname)} aria-expanded={open} aria-label="Menú del panel">
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {/* Escritorio */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-white/10 bg-zinc-950 md:flex">
        <div className="px-6 py-5">
          <p className="text-lg font-bold tracking-tight">El Refugio</p>
          <p className="text-[11px] uppercase tracking-widest text-zinc-600">Panel de administración</p>
        </div>
        {nav}
        {footer}
      </aside>

      {/* Móvil desplegable */}
      {open && (
        <div className="fixed inset-x-0 bottom-0 top-14 z-30 flex flex-col bg-zinc-950 md:hidden">
          {nav}
          {footer}
        </div>
      )}
    </>
  );
}

import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import { pages } from "@/lib/cms/registry";
import { Toaster } from "./_components/Toaster";
import AdminSidebar from "./_components/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdminPage();
  const unread = await prisma.inquiry.count({ where: { read: false } }).catch(() => 0);

  return (
    <Toaster>
      <div className="min-h-dvh md:flex">
        <AdminSidebar
          userName={session.user.name || session.user.email}
          unread={unread}
          pages={pages.map((p) => ({ id: p.id, label: p.label }))}
        />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </Toaster>
  );
}

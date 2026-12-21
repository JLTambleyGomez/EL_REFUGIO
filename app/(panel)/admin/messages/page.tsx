import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import MessagesList from "./MessagesList";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  await requireAdminPage();
  const inquiries = await prisma.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <MessagesList
      initial={inquiries.map((i) => ({ id: i.id, name: i.name, email: i.email, message: i.message, locale: i.locale, read: i.read, createdAt: i.createdAt.toISOString() }))}
    />
  );
}

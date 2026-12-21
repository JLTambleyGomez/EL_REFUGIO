import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/auth";
import { findPage } from "@/lib/cms/registry";
import { getRawEntries } from "@/lib/cms/content";
import ContentEditor from "../../_components/ContentEditor";

export const dynamic = "force-dynamic";

export default async function ContentPage({ params }: { params: Promise<{ page: string }> }) {
  await requireAdminPage();
  const { page: pageId } = await params;
  const page = findPage(pageId);
  if (!page) notFound();

  const entries = await getRawEntries().catch(() => ({}));
  return <ContentEditor page={page} initialEntries={entries} />;
}

import { requireAdminPage } from "@/lib/auth";
import MediaManager from "./MediaManager";

export const dynamic = "force-dynamic";

export default async function MediaPage() {
  await requireAdminPage();
  return <MediaManager />;
}

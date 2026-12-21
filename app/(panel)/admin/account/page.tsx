import { requireAdminPage } from "@/lib/auth";
import AccountForm from "./AccountForm";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await requireAdminPage();
  return <AccountForm email={session.user.email} />;
}

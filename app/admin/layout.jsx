import "./admin.css";
import {isAdmin} from "@/lib/server/auth";
import {unreadCount} from "@/lib/server/db";
import AdminShell from "@/components/admin/AdminShell";

export const metadata = {
  title: "Superadmin",
  robots: {index: false, follow: false},
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({children}) {
  if (!(await isAdmin())) return <>{children}</>;
  const unread = await unreadCount().catch(() => 0);
  return <AdminShell unread={unread}>{children}</AdminShell>;
}

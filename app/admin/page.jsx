import {redirect} from "next/navigation";
import {isAdmin} from "@/lib/server/auth";
import LoginForm from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (await isAdmin()) redirect("/admin/dashboard");
  return <LoginForm />;
}

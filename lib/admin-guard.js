// Server-side guard shared by admin pages and API routes.
import {cookies} from "next/headers";
import {NextResponse} from "next/server";
import {ADMIN_COOKIE, adminToken} from "@/lib/admin-auth";

export async function isAdmin() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return !!token && token === adminToken();
}

export async function requireAdmin() {
  if (!(await isAdmin())) {
    return NextResponse.json({error: "Unauthorized"}, {status: 401});
  }
  return null;
}

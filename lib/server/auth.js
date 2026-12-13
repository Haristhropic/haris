// Server-side admin auth: single shared password from the env, session
// cookie holds a hash of it (the password itself is never stored
// client-side). Used by admin pages, login/logout, and API routes.
import crypto from "crypto";
import {cookies} from "next/headers";
import {NextResponse} from "next/server";

export const ADMIN_COOKIE = "rahmad_admin";

export function adminToken() {
  const pw = process.env.ADMIN_PASSWORD || "admin123";
  return crypto.createHash("sha256").update(`rahmad-admin:${pw}`).digest("hex");
}

export function passwordMatches(candidate) {
  return typeof candidate === "string" && candidate === (process.env.ADMIN_PASSWORD || "admin123");
}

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

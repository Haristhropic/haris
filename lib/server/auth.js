// Server-side admin auth: single shared password from the env. The session
// cookie holds a JWT (HS256, 1-day expiry) signed with a key derived from
// that password, so expiry is enforced server-side and a leaked cookie
// dies on its own. Used by admin pages, login/logout, and API routes.
import crypto from "crypto";
import {cookies} from "next/headers";
import {NextResponse} from "next/server";
import {SignJWT, jwtVerify} from "jose";

export const ADMIN_COOKIE = "rahmad_admin";
export const SESSION_MAX_AGE = 60 * 60 * 24; // 1 day, matches the JWT exp

function adminPassword() {
  // Fail closed: no known default password when the env is missing.
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) throw new Error("ADMIN_PASSWORD env is required");
  return pw;
}

function secretKey() {
  // Prefer a dedicated random JWT_SECRET; fall back to a key derived from
  // the admin password so existing deployments need no new env to keep
  // working (setting JWT_SECRET rotates all sessions once).
  if (process.env.JWT_SECRET) return new TextEncoder().encode(process.env.JWT_SECRET);
  return new Uint8Array(crypto.createHash("sha256").update(`rahmad-admin-jwt:${adminPassword()}`).digest());
}

export async function adminToken() {
  return new SignJWT({role: "admin"})
    .setProtectedHeader({alg: "HS256"})
    .setIssuedAt()
    .setExpirationTime("1d")
    .sign(secretKey());
}

export function passwordMatches(candidate) {
  if (typeof candidate !== "string") return false;
  let wanted;
  try {
    wanted = adminPassword();
  } catch {
    return false;
  }
  const hash = (s) => crypto.createHash("sha256").update(s).digest();
  return crypto.timingSafeEqual(hash(candidate), hash(wanted));
}

export async function isAdmin() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  try {
    const {payload} = await jwtVerify(token, secretKey());
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export async function requireAdmin() {
  if (!(await isAdmin())) {
    return NextResponse.json({error: "Unauthorized"}, {status: 401});
  }
  return null;
}

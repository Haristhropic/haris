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

function secretKey() {
  const pw = process.env.ADMIN_PASSWORD || "admin123";
  return new Uint8Array(crypto.createHash("sha256").update(`rahmad-admin-jwt:${pw}`).digest());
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
  const wanted = process.env.ADMIN_PASSWORD || "admin123";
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

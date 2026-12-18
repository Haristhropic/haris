import {NextResponse} from "next/server";
import {ADMIN_COOKIE, SESSION_MAX_AGE, adminToken, passwordMatches} from "@/lib/server/auth";
import {rateLimited, recordHit, clearHits, clientIp} from "@/lib/server/ratelimit";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILURES = 10;

export async function POST(req) {
  const key = `login:${clientIp(req)}`;
  if (rateLimited(key, MAX_FAILURES, WINDOW_MS)) {
    return NextResponse.json({error: "Terlalu banyak percobaan. Coba lagi nanti."}, {status: 429});
  }
  const {password} = await req.json().catch(() => ({}));
  if (!passwordMatches(password)) {
    recordHit(key, WINDOW_MS);
    return NextResponse.json({error: "Password salah."}, {status: 401});
  }
  clearHits(key);
  const res = NextResponse.json({ok: true});
  res.cookies.set(ADMIN_COOKIE, await adminToken(), {
    secure: process.env.NODE_ENV === "production", httpOnly: true, sameSite: "lax", path: "/", maxAge: SESSION_MAX_AGE,
  });
  return res;
}

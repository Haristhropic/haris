import {NextResponse} from "next/server";
import {ADMIN_COOKIE, SESSION_MAX_AGE, adminToken, passwordMatches} from "@/lib/server/auth";

export async function POST(req) {
  const {password} = await req.json().catch(() => ({}));
  if (!passwordMatches(password)) {
    return NextResponse.json({error: "Password salah."}, {status: 401});
  }
  const res = NextResponse.json({ok: true});
  res.cookies.set(ADMIN_COOKIE, await adminToken(), {
    secure: process.env.NODE_ENV === "production", httpOnly: true, sameSite: "lax", path: "/", maxAge: SESSION_MAX_AGE,
  });
  return res;
}

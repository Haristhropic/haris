import {NextResponse} from "next/server";
import {ADMIN_COOKIE, adminToken, passwordMatches} from "@/lib/server/auth";

export async function POST(req) {
  const {password} = await req.json().catch(() => ({}));
  if (!passwordMatches(password)) {
    return NextResponse.json({error: "Password salah."}, {status: 401});
  }
  const res = NextResponse.json({ok: true});
  res.cookies.set(ADMIN_COOKIE, adminToken(), {
    secure: process.env.NODE_ENV === "production", httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

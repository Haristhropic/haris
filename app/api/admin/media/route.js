import {NextResponse} from "next/server";
import {revalidatePath} from "next/cache";
import {requireAdmin} from "@/lib/admin-guard";
import {putMedia, deleteMedia} from "@/lib/db";

export const dynamic = "force-dynamic";

const KEY = /^(project|note|site|messages)\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/;
const MAX_BYTES = 8 * 1024 * 1024;
const MIME = ["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"];

export async function POST(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = await req.json().catch(() => null);
  if (!body?.key || typeof body.key !== "string" || !KEY.test(body.key)) {
    return NextResponse.json({error: "Invalid media key."}, {status: 400});
  }
  const mime = String(body.mime || "");
  if (!MIME.includes(mime)) {
    return NextResponse.json({error: "Only JPEG, PNG, WebP, GIF and PDF are allowed."}, {status: 400});
  }
  const data = String(body.data || "").replace(/^data:[^;]+;base64,/, "");
  if (!data) return NextResponse.json({error: "Empty file."}, {status: 400});
  const size = Math.floor((data.length * 3) / 4);
  if (size > MAX_BYTES) return NextResponse.json({error: "File is larger than 8 MB."}, {status: 400});

  const row = await putMedia({
    key: body.key,
    filename: String(body.filename || "").slice(0, 160),
    mime,
    size,
    data,
  });
  revalidatePath("/", "layout");
  const version = Math.floor(new Date(row.updated_at).getTime() / 1000);
  return NextResponse.json({ok: true, url: `/api/media/${body.key}?v=${version}`, size, version});
}

export async function DELETE(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const key = new URL(req.url).searchParams.get("key");
  if (!key || !KEY.test(key)) return NextResponse.json({error: "Invalid media key."}, {status: 400});
  await deleteMedia(key);
  revalidatePath("/", "layout");
  return NextResponse.json({ok: true});
}

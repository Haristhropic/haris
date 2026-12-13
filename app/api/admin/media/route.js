import {NextResponse} from "next/server";
import {revalidatePath} from "next/cache";
import {createHash} from "node:crypto";
import {requireAdmin} from "@/lib/admin-guard";
import {putMedia, deleteMedia, getMedia} from "@/lib/db";
import {cloudinaryUrl, CLOUDINARY_CLOUD} from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

const KEY = /^(project|note|site|messages)\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/;
const CLOUDINARY_ID = /^harisport\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/;
const MAX_BYTES = 8 * 1024 * 1024;
const MIME = ["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"];
const IMAGE_MIME = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

// Best-effort asset removal from Cloudinary; needs the API secret, which
// only the server env has. Without it the Neon mapping is still removed
// and the orphaned asset is left in the folder.
async function destroyCloudinary(publicId) {
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!secret || !publicId) return;
  const apiKey = process.env.CLOUDINARY_API_KEY || "569272588335575";
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHash("sha1")
    .update(`public_id=${publicId}&timestamp=${timestamp}${secret}`)
    .digest("hex");
  const form = new FormData();
  form.append("public_id", publicId);
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("signature", signature);
  await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/destroy`, {method: "POST", body: form}).catch(() => {});
}

export async function POST(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = await req.json().catch(() => null);
  if (!body?.key || typeof body.key !== "string" || !KEY.test(body.key)) {
    return NextResponse.json({error: "Invalid media key."}, {status: 400});
  }

  // Photo path: the file already went straight to Cloudinary from the
  // browser; save only its public_id mapping in Neon.
  const cloudinaryId = String(body.cloudinaryId || "");
  if (cloudinaryId) {
    if (!CLOUDINARY_ID.test(cloudinaryId)) {
      return NextResponse.json({error: "Invalid Cloudinary id."}, {status: 400});
    }
    const mime = String(body.mime || "");
    if (!IMAGE_MIME.includes(mime)) {
      return NextResponse.json({error: "Cloudinary asset is not an allowed image type."}, {status: 400});
    }
    const size = Math.floor(Number(body.size) || 0);
    if (!size || size > MAX_BYTES) {
      return NextResponse.json({error: "File is larger than 8 MB."}, {status: 400});
    }
    await putMedia({
      key: body.key,
      filename: String(body.filename || "").slice(0, 160),
      mime,
      size,
      data: "",
      cloudinaryId,
    });
    revalidatePath("/", "layout");
    return NextResponse.json({ok: true, url: cloudinaryUrl(cloudinaryId, body.key), size});
  }

  // Legacy path (CV PDF, message attachments): base64 stored in Neon.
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
  const row = await getMedia(key).catch(() => null);
  await deleteMedia(key);
  await destroyCloudinary(row?.cloudinary_id);
  revalidatePath("/", "layout");
  return NextResponse.json({ok: true});
}

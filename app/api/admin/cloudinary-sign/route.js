import {NextResponse} from "next/server";
import {createHash} from "node:crypto";
import {requireAdmin} from "@/lib/server/auth";
import {CLOUDINARY_CLOUD, CLOUDINARY_FOLDER, CLOUDINARY_ID_RE} from "@/lib/media";

export const dynamic = "force-dynamic";

// Issues signed-upload params for the admin editor so uploads need the
// server-held API secret instead of a public unsigned preset anyone can
// extract from the JS bundle. Without CLOUDINARY_API_SECRET on the server
// the client falls back to the unsigned preset (still admin-gated mapping).
export async function POST(req) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const {publicId} = await req.json().catch(() => ({}));
  if (!publicId || typeof publicId !== "string" || !CLOUDINARY_ID_RE.test(`${CLOUDINARY_FOLDER}/${publicId}`)) {
    return NextResponse.json({error: "Invalid public id."}, {status: 400});
  }
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!secret) {
    return NextResponse.json({signed: false, cloud: CLOUDINARY_CLOUD, folder: CLOUDINARY_FOLDER});
  }
  const apiKey = process.env.CLOUDINARY_API_KEY || "569272588335575";
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHash("sha1")
    .update(`folder=${CLOUDINARY_FOLDER}&public_id=${publicId}&timestamp=${timestamp}${secret}`)
    .digest("hex");
  return NextResponse.json({signed: true, cloud: CLOUDINARY_CLOUD, folder: CLOUDINARY_FOLDER, apiKey, timestamp, signature});
}

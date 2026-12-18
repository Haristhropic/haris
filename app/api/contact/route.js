import {NextResponse} from "next/server";
import {randomUUID} from "node:crypto";
import {createMessage, putMedia} from "@/lib/server/db";
import {rateLimited, recordHit, clientIp} from "@/lib/server/ratelimit";

const MAX_FILE = 5 * 1024 * 1024;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const WINDOW_MS = 10 * 60 * 1000;

// The declared upload type is attacker-controlled, so the stored MIME comes
// from magic-byte sniffing of a small allowlist (no SVG/HTML ever lands).
function sniffMime(buf) {
  if (buf.subarray(0, 5).toString("latin1") === "%PDF-") return "application/pdf";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  const head = buf.subarray(0, 12).toString("latin1");
  if (head.startsWith("GIF87a") || head.startsWith("GIF89a")) return "image/gif";
  if (head.startsWith("RIFF") && head.endsWith("WEBP")) return "image/webp";
  return null;
}

// Public contact endpoint: stores the message (and optional attachment) so it
// appears in the admin inbox. No auth, but bounded, validated and throttled.
export async function POST(req) {
  const limitKey = `contact:${clientIp(req)}`;
  if (rateLimited(limitKey, 5, WINDOW_MS)) {
    return NextResponse.json({error: "Terlalu banyak pesan. Coba lagi nanti."}, {status: 429});
  }
  const fd = await req.formData().catch(() => null);
  if (!fd) return NextResponse.json({error: "Invalid form submission."}, {status: 400});

  const name = String(fd.get("name") || "").trim().slice(0, 100);
  const email = String(fd.get("email") || "").trim().slice(0, 254);
  const message = String(fd.get("message") || "").trim();
  if (!name || !EMAIL.test(email) || !message) {
    return NextResponse.json({error: "Name, a valid email and a message are required."}, {status: 400});
  }
  if (message.length > 10000) {
    return NextResponse.json({error: "Message is too long."}, {status: 400});
  }

  let attachmentKey = "";
  const file = fd.get("attachment");
  if (file && typeof file === "object" && file.size > 0) {
    if (file.size > MAX_FILE) {
      return NextResponse.json({error: "Attachment is larger than 5 MB."}, {status: 400});
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    const mime = sniffMime(bytes);
    if (!mime) {
      return NextResponse.json({error: "Lampiran harus PDF atau gambar JPG/PNG/WebP/GIF."}, {status: 400});
    }
    const safe = String(file.name || "attachment").replace(/[^\w.\-]+/g, "-").slice(-80);
    attachmentKey = `messages/${randomUUID()}-${safe}`;
    await putMedia({
      key: attachmentKey,
      filename: String(file.name || safe),
      mime,
      size: file.size,
      data: bytes.toString("base64"),
    });
  }

  recordHit(limitKey, WINDOW_MS);
  await createMessage({
    name, email, message,
    phone: String(fd.get("phone") || "").trim().slice(0, 80),
    topic: String(fd.get("topic") || "").trim().slice(0, 80),
    budget: String(fd.get("budget") || "").trim().slice(0, 80),
    attachmentKey,
  });
  return NextResponse.json({ok: true});
}

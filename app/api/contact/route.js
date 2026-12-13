import {NextResponse} from "next/server";
import {createMessage, putMedia} from "@/lib/server/db";

const MAX_FILE = 5 * 1024 * 1024;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Public contact endpoint: stores the message (and optional attachment) so it
// appears in the admin inbox. No auth, but bounded and validated.
export async function POST(req) {
  const fd = await req.formData().catch(() => null);
  if (!fd) return NextResponse.json({error: "Invalid form submission."}, {status: 400});

  const name = String(fd.get("name") || "").trim();
  const email = String(fd.get("email") || "").trim();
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
    const safe = String(file.name || "attachment").replace(/[^\w.\-]+/g, "-").slice(-80);
    attachmentKey = `messages/${Date.now()}-${safe}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    await putMedia({
      key: attachmentKey,
      filename: String(file.name || safe),
      mime: String(file.type || "application/octet-stream"),
      size: file.size,
      data: bytes.toString("base64"),
    });
  }

  await createMessage({
    name, email, message,
    phone: String(fd.get("phone") || "").trim().slice(0, 80),
    topic: String(fd.get("topic") || "").trim().slice(0, 80),
    budget: String(fd.get("budget") || "").trim().slice(0, 80),
    attachmentKey,
  });
  return NextResponse.json({ok: true});
}

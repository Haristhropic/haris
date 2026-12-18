import {getMedia} from "@/lib/server/db";
import {isAdmin} from "@/lib/server/auth";

export const dynamic = "force-dynamic";

// Serves uploads stored in Neon. Public pages request /api/media/<key>?v=<ts>,
// so the immutable cache stays correct when an image is replaced.
// messages/* are private contact attachments: admin-only, forced download,
// never cached publicly (they may contain personal documents).
export async function GET(_req, {params}) {
  const {key} = await params;
  const joined = (key || []).join("/");
  const isMessageFile = joined.startsWith("messages/");
  if (isMessageFile && !(await isAdmin())) {
    return new Response("Unauthorized", {status: 401});
  }
  const row = await getMedia(joined);
  if (!row) return new Response("Not found", {status: 404});
  const body = Buffer.from(row.data, "base64");
  const filename = String(row.filename || "").replace(/["\r\n]/g, "");
  if (isMessageFile) {
    return new Response(body, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Length": String(body.length),
        "Cache-Control": "private, no-store",
        "Content-Disposition": `attachment${filename ? `; filename="${filename}"` : ""}`,
        "Content-Security-Policy": "sandbox",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  return new Response(body, {
    headers: {
      "Content-Type": row.mime,
      "Content-Length": String(body.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Disposition": `inline${filename ? `; filename="${filename}"` : ""}`,
    },
  });
}

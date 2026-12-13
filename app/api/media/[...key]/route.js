import {getMedia} from "@/lib/server/db";

export const dynamic = "force-dynamic";

// Serves uploads stored in Neon. Public pages request /api/media/<key>?v=<ts>,
// so the immutable cache stays correct when an image is replaced.
export async function GET(_req, {params}) {
  const {key} = await params;
  const row = await getMedia((key || []).join("/"));
  if (!row) return new Response("Not found", {status: 404});
  const body = Buffer.from(row.data, "base64");
  return new Response(body, {
    headers: {
      "Content-Type": row.mime,
      "Content-Length": String(body.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Disposition": `inline${row.filename ? `; filename="${row.filename.replace(/"/g, "")}"` : ""}`,
    },
  });
}

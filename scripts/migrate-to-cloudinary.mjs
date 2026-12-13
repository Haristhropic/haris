// One-off migration: upload the /public fallback photos to Cloudinary
// (folder "harisport"; the unsigned preset stores them as AVIF) and write
// the key -> cloudinary_id mapping into Neon, mirroring putMedia in
// lib/server/db.js. Idempotent: uploads overwrite the same public_id and
// the Neon upsert replaces the mapping. CV PDF is intentionally skipped
// (it stays a legacy base64/static file).
// Run: npx tsx scripts/migrate-to-cloudinary.mjs
import fs from "node:fs";
import path from "node:path";
import {neon} from "@neondatabase/serverless";
import {PORTRAIT_KEY, noteCoverKey, projectShotKey, projectPhoneKey} from "../lib/media.js";

function loadEnvLocal() {
  const file = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m || process.env[m[1]] !== undefined) continue;
    process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

loadEnvLocal();
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set (.env.local).");
const sql = neon(process.env.DATABASE_URL);
const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "ppeinojo";
const PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "harisport";
const pub = (rel) => path.join(process.cwd(), "public", rel);

async function migrate(key, file) {
  if (!fs.existsSync(file)) {
    console.log(`skip (missing) ${key}`);
    return false;
  }
  const form = new FormData();
  form.append("file", new Blob([fs.readFileSync(file)]), path.basename(file));
  form.append("upload_preset", PRESET);
  form.append("folder", "harisport");
  form.append("public_id", key);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, {method: "POST", body: form});
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${key}: ${data.error?.message || res.status}`);
  await sql`
    insert into media (key, filename, mime, size, data, cloudinary_id)
    values (${key}, ${path.basename(file)}, ${`image/${data.format}`}, ${data.bytes}, ${""}, ${data.public_id})
    on conflict (key) do update set
      filename = excluded.filename, mime = excluded.mime, size = excluded.size,
      data = excluded.data, cloudinary_id = excluded.cloudinary_id, updated_at = now()`;
  console.log(`ok ${key} -> ${data.public_id} (${data.format}, ${data.bytes}b)`);
  return true;
}

const projects = await sql`select slug from projects order by position`;
const notes = await sql`select slug from notes order by position`;
let done = 0;
for (const {slug} of projects) {
  for (let n = 1; n <= 6; n++) if (await migrate(projectShotKey(slug, n), pub(`images/shots/${slug}-${n}.jpg`))) done++;
  for (let n = 1; n <= 5; n++) if (await migrate(projectPhoneKey(slug, n), pub(`images/shots/${slug}-m${n}.jpg`))) done++;
}
for (const {slug} of notes) if (await migrate(noteCoverKey(slug), pub(`images/notes/${slug}.jpg`))) done++;
if (await migrate(PORTRAIT_KEY, pub("images/portrait.jpg"))) done++;
console.log(`migrated ${done} assets`);

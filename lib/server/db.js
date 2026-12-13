// Neon Postgres access (server-only). Lazy client so importing this module
// never throws when DATABASE_URL is absent (e.g. builds without env) —
// callers in lib/content.js catch failures and fall back to static data.
// Uses the pooled DATABASE_URL; migrations belong in SQL run over
// DATABASE_URL_UNPOOLED, not here.
import {neon} from "@neondatabase/serverless";

let client;
function sql(strings, ...values) {
  if (!client) client = neon(process.env.DATABASE_URL);
  return client(strings, ...values);
}

// ---------- projects ----------
export async function listProjects() {
  return sql`
    select slug, title, description, role, year, industry, accent, category, status, position,
           overview, platform, deliverables, website, story, outcomes, updated_at
    from projects order by position asc, slug asc`;
}

export async function upsertProject(p) {
  const story = JSON.stringify(Array.isArray(p.story) ? p.story.filter((s) => s != null) : []);
  const outcomes = JSON.stringify(Array.isArray(p.outcomes) ? p.outcomes.filter((s) => s != null) : []);
  const [row] = await sql`
    insert into projects (slug, title, description, role, year, industry, accent, category, status, position,
                          overview, platform, deliverables, website, story, outcomes)
    values (${p.slug}, ${p.title}, ${p.description || ""}, ${p.role || ""}, ${p.year || "2026"},
            ${p.industry || ""}, ${p.accent || "#171717"}, ${p.category}, ${p.status}, ${p.position || 0},
            ${p.overview || ""}, ${p.platform || ""}, ${p.deliverables || ""}, ${p.website || ""},
            ${story}::jsonb, ${outcomes}::jsonb)
    on conflict (slug) do update set
      title = excluded.title, description = excluded.description, role = excluded.role,
      year = excluded.year, industry = excluded.industry, accent = excluded.accent,
      category = excluded.category, status = excluded.status, position = excluded.position,
      overview = excluded.overview, platform = excluded.platform, deliverables = excluded.deliverables,
      website = excluded.website, story = excluded.story, outcomes = excluded.outcomes,
      updated_at = now()
    returning slug`;
  return row;
}

export async function deleteProject(slug) {
  await sql`delete from projects where slug = ${slug}`;
}

// ---------- notes ----------
export async function listNotes() {
  return sql`
    select slug, title, meta, description, category, position, lead, body, tags, updated_at
    from notes order by position asc, slug asc`;
}

export async function upsertNote(n) {
  const [row] = await sql`
    insert into notes (slug, title, meta, description, category, position, lead, body, tags)
    values (${n.slug}, ${n.title}, ${n.meta || ""}, ${n.description || ""}, ${n.category}, ${n.position || 0},
            ${n.lead || ""}, ${n.body || ""}, ${n.tags || "Field notes"})
    on conflict (slug) do update set
      title = excluded.title, meta = excluded.meta, description = excluded.description,
      category = excluded.category, position = excluded.position, lead = excluded.lead,
      body = excluded.body, tags = excluded.tags, updated_at = now()
    returning slug`;
  return row;
}

export async function deleteNote(slug) {
  await sql`delete from notes where slug = ${slug}`;
}

// ---------- site settings ----------
export async function getSettings() {
  const [row] = await sql`select value from site_settings where key = 'site'`;
  return row?.value ?? null;
}

export async function saveSettings(value) {
  await sql`
    insert into site_settings (key, value) values ('site', ${JSON.stringify(value)}::jsonb)
    on conflict (key) do update set value = excluded.value, updated_at = now()`;
}

// ---------- messages ----------
export async function listMessages() {
  return sql`
    select id, name, email, phone, topic, budget, message, attachment_key, read, created_at
    from messages order by created_at desc`;
}

export async function createMessage(m) {
  const [row] = await sql`
    insert into messages (name, email, phone, topic, budget, message, attachment_key)
    values (${m.name}, ${m.email}, ${m.phone || ""}, ${m.topic || ""}, ${m.budget || ""},
            ${m.message}, ${m.attachmentKey || ""})
    returning id`;
  return row;
}

export async function setMessageRead(id, read) {
  await sql`update messages set read = ${!!read} where id = ${id}`;
}

export async function deleteMessage(id) {
  await sql`delete from messages where id = ${id}`;
}

export async function unreadCount() {
  const [row] = await sql`select count(*)::int as n from messages where not read`;
  return row?.n ?? 0;
}

// ---------- media (photos in Cloudinary + cloudinary_id here; files
// like the CV PDF and message attachments stay as base64 in `data`) ----------
export async function listMedia() {
  return sql`select key, filename, mime, size, cloudinary_id, updated_at from media order by key asc`;
}

export async function getMedia(key) {
  const [row] = await sql`select key, filename, mime, size, data, cloudinary_id, updated_at from media where key = ${key}`;
  return row ?? null;
}

export async function putMedia({key, filename, mime, size, data = "", cloudinaryId = null}) {
  const [row] = await sql`
    insert into media (key, filename, mime, size, data, cloudinary_id)
    values (${key}, ${filename || ""}, ${mime}, ${size}, ${data}, ${cloudinaryId})
    on conflict (key) do update set
      filename = excluded.filename, mime = excluded.mime, size = excluded.size,
      data = excluded.data, cloudinary_id = excluded.cloudinary_id, updated_at = now()
    returning key, updated_at`;
  return row;
}

export async function deleteMedia(key) {
  await sql`delete from media where key = ${key}`;
}

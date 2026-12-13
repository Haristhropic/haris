// Public content source: Neon DB first (so admin edits go live), static
// lib/data.js + defaults as fallback when the database is unreachable or empty.
import {WORK as FALLBACK_WORK, NOTES as FALLBACK_NOTES} from "./data";
import {NOTE_META, NOTE_CAT, NOTE_DESC} from "./notes-data";
import {DEFAULT_SITE} from "./site-defaults";

const FALLBACK_CAT = {
  "108-in-se": "websites", "sofa-store": "stores", "entrevue": "platforms",
  "nota-club": "platforms", "oleg-semak": "personal", "closer-connection": "apps",
};

// Static image slots keep working until an upload replaces them.
const shotsFor = (slug) => [1, 2, 3, 4, 5, 6].map((n) => `/shots/${slug}-${n}.jpg`);
const phonesFor = (slug) => [1, 2, 3, 4, 5].map((n) => `/shots/${slug}-m${n}.jpg`);

// Deep merge saved settings over defaults so a missing field never blanks the site.
function merge(base, patch) {
  if (patch === undefined || patch === null) return base;
  if (Array.isArray(base) || Array.isArray(patch)) return patch;
  if (typeof base === "object" && typeof patch === "object") {
    const out = {...base};
    for (const k of Object.keys(patch)) out[k] = merge(base[k], patch[k]);
    return out;
  }
  return patch;
}

async function mediaIndex() {
  try {
    const {listMedia} = await import("./db");
    const rows = await listMedia();
    return Object.fromEntries(rows.map((r) => [r.key, r]));
  } catch {
    return {};
  }
}

const mediaUrl = (row) =>
  row ? `/api/media/${row.key}?v=${Math.floor(new Date(row.updated_at).getTime() / 1000)}` : null;

export function formatBytes(n) {
  if (!n) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export async function getSite() {
  let saved = null;
  try {
    const {getSettings} = await import("./db");
    saved = await getSettings();
  } catch {}
  const site = merge(DEFAULT_SITE, saved || {});
  const media = await mediaIndex();

  const portrait = media["site/portrait"];
  site.identity.portrait = mediaUrl(portrait) || "/about-portrait.jpg?v=2";

  const cv = media["site/cv"];
  site.cv.url = mediaUrl(cv) || "/rahmad-haris-cv.pdf";
  site.cv.filename = cv?.filename || "rahmad-haris-cv.pdf";
  if (cv?.size) site.cv.size = formatBytes(cv.size);
  if (cv?.updated_at) site.cv.updated = String(new Date(cv.updated_at).getFullYear());

  return site;
}

export async function getProjects() {
  try {
    const {listProjects} = await import("./db");
    const rows = await listProjects();
    if (!rows?.length) throw new Error("projects table empty");
    const media = await mediaIndex();
    return rows.map((r, i) => {
      const shots = shotsFor(r.slug);
      const phones = phonesFor(r.slug);
      for (let n = 1; n <= 6; n++) {
        const up = media[`project/${r.slug}/${n}`];
        if (up) shots[n - 1] = mediaUrl(up);
      }
      for (let n = 1; n <= 5; n++) {
        const up = media[`project/${r.slug}/m${n}`];
        if (up) phones[n - 1] = mediaUrl(up);
      }
      return {
        slug: r.slug, title: r.title, desc: r.description, role: r.role, year: r.year,
        industry: r.industry, accent: r.accent, cat: r.category,
        building: r.status === "building", index: i + 1,
        overview: r.overview, platform: r.platform, deliverables: r.deliverables, website: r.website,
        story: Array.isArray(r.story) ? r.story : [],
        outcomes: Array.isArray(r.outcomes) ? r.outcomes : [],
        shots, phones,
      };
    });
  } catch {
    return FALLBACK_WORK.map((w) => ({
      ...w, cat: FALLBACK_CAT[w.slug] || "websites",
      overview: "", platform: "Web", deliverables: "Website, UX/UI Design", website: "— ↗",
      story: [], outcomes: [], shots: shotsFor(w.slug), phones: phonesFor(w.slug),
    }));
  }
}

export async function getNotes() {
  try {
    const {listNotes} = await import("./db");
    const rows = await listNotes();
    if (!rows?.length) throw new Error("notes table empty");
    const media = await mediaIndex();
    return rows.map((r) => ({
      slug: r.slug, title: r.title, meta: r.meta, desc: r.description, lead: r.lead || r.description,
      cat: r.category, tags: r.tags || "Field notes", body: r.body || "",
      image: mediaUrl(media[`note/${r.slug}`]) || `/notes/${r.slug}.jpg`,
    }));
  } catch {
    return FALLBACK_NOTES.map((n) => ({
      slug: n.slug, title: n.title, meta: NOTE_META[n.slug] || "",
      desc: NOTE_DESC[n.slug] || "", lead: NOTE_DESC[n.slug] || "",
      cat: NOTE_CAT[n.slug] || "websites", tags: n.tags || "Field notes", body: "",
      image: `/notes/${n.slug}.jpg`,
    }));
  }
}

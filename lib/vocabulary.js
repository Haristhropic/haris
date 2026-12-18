// Shared site vocabulary: category/status values and labels, nav entries,
// slug validation, and the canonical site URL. Single home for client
// editors, server routes, and public archives so spellings cannot drift.
export const CATEGORIES = ["websites", "stores", "platforms", "personal", "apps"];
export const STATUSES = ["launched", "building"];
export const CATEGORY_LABELS = {websites: "Websites", stores: "Stores", platforms: "Platforms", personal: "Personal", apps: "Apps"};
export const CATEGORY_LABELS_PUBLIC = {websites: "Websites", stores: "Stores", platforms: "Platforms", personal: "Personal sites", apps: "Apps"};
// Certificate domains for the /notes route (now the credentials page; the
// URL stays /notes, only the label and content changed).
export const CERT_CATEGORIES = ["certification", "course", "competition"];
export const CERT_CATEGORY_LABELS = {certification: "Certification", course: "Course", competition: "Competition"};
export const NAV = [["Work", "/work"], ["Certificates", "/notes"], ["About", "/about"], ["Contact", "/contact"]];
export const isValidSlug = (s) => typeof s === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
// Admin-entered URLs rendered as hrefs: only http(s) passes, so a stored
// "javascript:..." value can never become a clickable script.
export const safeHttpUrl = (url) => (typeof url === "string" && /^https?:\/\//i.test(url.trim()) ? url.trim() : null);
export const SITE_URL = "https://www.harisabdil.web.id";

export function slugTitleError(item) {
  if (!isValidSlug(item?.slug)) return "Slug wajib: huruf kecil, angka, tanda hubung.";
  if (!item?.title?.trim()) return "Judul wajib diisi.";
  return null;
}

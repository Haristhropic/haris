// Media concept: key naming, the Cloudinary-vs-legacy storage branch, and
// URL decisions live here so editors, routes, and public content assembly
// stop spelling keys or re-aliasing rowUrl. Photos are AVIF originals in
// Cloudinary (folder "harisport", converted to AVIF in the browser before
// upload); Neon stores the key -> cloudinary_id mapping. The site always
// receives WebP delivery URLs. Non-photos (CV PDF, message attachments)
// stay base64 in Neon and are served by /api/media.
import {CloudinaryImage} from "@cloudinary/url-gen";
import {scale} from "@cloudinary/url-gen/actions/resize";
import {format, quality} from "@cloudinary/url-gen/actions/delivery";
import {webp} from "@cloudinary/url-gen/qualifiers/format";
import {auto as autoQuality} from "@cloudinary/url-gen/qualifiers/quality";

export const CLOUDINARY_CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "ppeinojo";
export const CLOUDINARY_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "harisport";
export const CLOUDINARY_FOLDER = "harisport";

export const MEDIA_KEY_RE = /^(project|note|site|messages)\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/;
export const CLOUDINARY_ID_RE = /^harisport\/[a-zA-Z0-9][a-zA-Z0-9._/-]*$/;

export const PORTRAIT_KEY = "site/portrait";
export const CV_KEY = "site/cv";
export const noteCoverKey = (slug) => `note/${slug}`;
export const projectShotKey = (slug, n) => `project/${slug}/${n}`;
export const projectPhoneKey = (slug, n) => `project/${slug}/m${n}`;

export function widthForKey(key = "") {
  if (key === PORTRAIT_KEY) return 800;
  if (/^project\/[^/]+\/m\d+$/.test(key)) return 750;
  if (key.startsWith("project/")) return 1600;
  if (key.startsWith("note/")) return 1200;
  return 1200;
}

export function cloudinaryUrl(publicId, key = "") {
  if (!publicId) return null;
  const img = new CloudinaryImage(publicId);
  img.setCloudConfig({cloudName: CLOUDINARY_CLOUD});
  return img
    .resize(scale().width(widthForKey(key)))
    .delivery(format(webp()))
    .delivery(quality(autoQuality()))
    .toURL();
}

// Single URL builder for a Neon media row (public site + admin previews):
// Cloudinary delivery URL when the row points at Cloudinary, else the
// legacy base64-in-Neon route.
export function rowUrl(row) {
  if (!row) return "";
  if (row.cloudinary_id) return cloudinaryUrl(row.cloudinary_id, row.key);
  return `/api/media/${row.key}?v=${Math.floor(new Date(row.updated_at).getTime() / 1000)}`;
}

export function formatBytes(n) {
  if (!n) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

// Photos live in Cloudinary (folder "harisport"); Neon stores only the
// mapping key -> cloudinary_id. Originals are converted to AVIF on upload
// (upload preset incoming transformation); the site always receives WebP
// via delivery transforms below.
import {CloudinaryImage} from "@cloudinary/url-gen";
import {scale} from "@cloudinary/url-gen/actions/resize";
import {format, quality} from "@cloudinary/url-gen/actions/delivery";
import {webp} from "@cloudinary/url-gen/qualifiers/format";
import {auto as autoQuality} from "@cloudinary/url-gen/qualifiers/quality";

export const CLOUDINARY_CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "ppeinojo";
export const CLOUDINARY_FOLDER = "harisport";

export function widthForKey(key = "") {
  if (key === "site/portrait") return 800;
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

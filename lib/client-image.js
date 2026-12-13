"use client";
// Browser-side file prep for uploads: images are downscaled and re-encoded so
// the database stays small and uploads are fast; other files pass through.

function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read this image.")); };
    img.src = url;
  });
}

export async function prepareImage(file, maxW = 1600, quality = 0.82) {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
  let source;
  try {
    source = await createImageBitmap(file, {imageOrientation: "from-image"});
  } catch {
    source = await loadImage(file);
  }
  const w = source.width || source.naturalWidth;
  const h = source.height || source.naturalHeight;
  const scale = Math.min(1, maxW / w);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  canvas.getContext("2d").drawImage(source, 0, 0, canvas.width, canvas.height);
  if (source.close) source.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
  if (!blob) throw new Error("Could not process this image.");
  const dataUrl = await blobToDataURL(blob);
  return {
    data: dataUrl.split(",")[1],
    mime: "image/jpeg",
    filename: String(file.name || "image").replace(/\.[^.]+$/, "") + ".jpg",
    size: blob.size,
  };
}

// Same resize as prepareImage, but returns a Blob for direct upload
// to Cloudinary instead of a base64 string for the database.
export async function prepareImageBlob(file, maxW = 2000, quality = 0.85) {
  const img = await prepareImage(file, maxW, quality);
  const bin = atob(img.data);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return {blob: new Blob([bytes], {type: "image/jpeg"}), filename: img.filename, size: img.size};
}

export async function prepareFile(file) {
  const dataUrl = await blobToDataURL(file);
  return {
    data: dataUrl.split(",")[1],
    mime: file.type || "application/octet-stream",
    filename: file.name || "file",
    size: file.size,
  };
}

"use client";
// Browser-side file prep for uploads: images are downscaled and re-encoded so
// uploads stay small; other files pass through.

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

async function drawCanvas(file, maxW) {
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
  return canvas;
}

export async function prepareImage(file, maxW = 1600, quality = 0.82) {
  const canvas = await drawCanvas(file, maxW);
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

// Convert to AVIF in the browser so Cloudinary stores AVIF originals;
// browsers without AVIF canvas encoding fall back to JPEG.
export async function prepareImageAvif(file, maxW = 2000, quality = 0.8) {
  const canvas = await drawCanvas(file, maxW);
  const base = String(file.name || "image").replace(/\.[^.]+$/, "");
  const avif = await new Promise((resolve) => canvas.toBlob(resolve, "image/avif", quality));
  if (avif && avif.type === "image/avif") {
    return {blob: avif, filename: `${base}.avif`, size: avif.size, format: "avif"};
  }
  const jpeg = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
  if (!jpeg) throw new Error("Could not process this image.");
  return {blob: jpeg, filename: `${base}.jpg`, size: jpeg.size, format: "jpeg"};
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

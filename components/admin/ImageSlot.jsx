"use client";
// One image slot: preview, upload, replace, remove. Photos are converted
// to AVIF in the browser, upload straight to Cloudinary (folder
// "harisport", unsigned preset), and the returned public_id is saved to
// Neon; the public page serves the WebP delivery URL after saving.
import {useRef, useState} from "react";
import {prepareImageAvif} from "@/lib/client/client-image";
import {CLOUDINARY_CLOUD, CLOUDINARY_PRESET, CLOUDINARY_FOLDER} from "@/lib/media";

export default function ImageSlot({label, mediaKey, fallback = "", apiUrl = "", maxW = 1600, phone = false, onSaved}) {
  const fileRef = useRef(null);
  const [url, setUrl] = useState(apiUrl || fallback);
  const [has, setHas] = useState(!!apiUrl);
  const [broken, setBroken] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const upload = async (file) => {
    if (!file) return;
    setBusy(true); setErr("");
    try {
      const {blob, filename, size} = await prepareImageAvif(file, phone ? 720 : maxW);
      // Signed params from the server when available; unsigned preset is the
      // fallback so uploads keep working before the API secret is configured.
      const signRes = await fetch("/api/admin/cloudinary-sign", {
        method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({publicId: mediaKey}),
      });
      const sign = await signRes.json().catch(() => ({}));
      if (!signRes.ok) throw new Error(sign.error || "Upload gagal.");
      const form = new FormData();
      form.append("file", blob, filename);
      form.append("folder", CLOUDINARY_FOLDER);
      form.append("public_id", mediaKey);
      if (sign.signed) {
        form.append("api_key", sign.apiKey);
        form.append("timestamp", String(sign.timestamp));
        form.append("signature", sign.signature);
      } else {
        form.append("upload_preset", CLOUDINARY_PRESET);
      }
      const up = await fetch(`https://api.cloudinary.com/v1_1/${sign.cloud || CLOUDINARY_CLOUD}/image/upload`, {method: "POST", body: form});
      const data = await up.json().catch(() => ({}));
      if (!up.ok) throw new Error(data.error?.message || "Upload ke Cloudinary gagal.");
      const res = await fetch("/api/admin/media", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          key: mediaKey,
          cloudinaryId: data.public_id,
          filename: data.original_filename || filename,
          mime: `image/${data.format || "jpeg"}`,
          size: data.bytes || size,
        }),
      });
      const saved = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(saved.error || "Gagal menyimpan ke database.");
      setUrl(saved.url); setHas(true); setBroken(false);
      onSaved?.(saved.url);
    } catch (e) {
      setErr(e.message || "Gagal mengunggah gambar.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const remove = async () => {
    if (!window.confirm("Hapus gambar ini dari situs?")) return;
    setBusy(true); setErr("");
    try {
      const res = await fetch(`/api/admin/media?key=${encodeURIComponent(mediaKey)}`, {method: "DELETE"});
      if (!res.ok) throw new Error("Gagal menghapus gambar.");
      setUrl(fallback); setHas(false); setBroken(false);
      onSaved?.(fallback);
    } catch (e) {
      setErr(e.message || "Gagal menghapus gambar.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ad-slot">
      <span className="ad-slot-label">{label}</span>
      <div className="ad-slot-frame">
        {url && !broken ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={url} src={url} alt="" loading="lazy" onError={() => setBroken(true)} />
        ) : (
          <span className="ad-slot-empty">Tidak ada gambar</span>
        )}
        {busy && <span className="ad-slot-busy">Mengunggah…</span>}
      </div>
      <div className="ad-slot-actions">
        <button type="button" onClick={() => fileRef.current?.click()} disabled={!mediaKey || busy}>
          {has ? "Ganti" : "Unggah"}
        </button>
        {has && <button type="button" className="rm" onClick={remove} disabled={busy}>Hapus</button>}
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} />
      </div>
      {err && <p className="ad-error">{err}</p>}
    </div>
  );
}

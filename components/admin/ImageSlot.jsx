"use client";
// One image slot: preview, upload (resized in the browser), replace, remove.
// Uploads are stored in Neon and served from /api/media/<key>?v=<ts>, so the
// public page picks the new file up immediately after revalidation.
import {useRef, useState} from "react";
import {prepareImage} from "@/lib/client-image";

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
      const img = await prepareImage(file, phone ? 720 : maxW);
      const res = await fetch("/api/admin/media", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({key: mediaKey, ...img}),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Upload failed.");
      setUrl(data.url); setHas(true); setBroken(false);
      onSaved?.(data.url);
    } catch (e) {
      setErr(e.message || "Upload failed.");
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
      if (!res.ok) throw new Error("Could not remove the image.");
      setUrl(fallback); setHas(false); setBroken(false);
      onSaved?.(fallback);
    } catch (e) {
      setErr(e.message || "Could not remove the image.");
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

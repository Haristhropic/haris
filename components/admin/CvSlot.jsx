"use client";
// CV file slot: upload a PDF, see the current file, replace or remove it.
import {useRef, useState} from "react";
import {prepareFile} from "@/lib/client-image";

export default function CvSlot({mediaKey, apiUrl = "", filename = "", size = ""}) {
  const fileRef = useRef(null);
  const [url, setUrl] = useState(apiUrl || "/rahmad-haris-cv.pdf");
  const [has, setHas] = useState(!!apiUrl);
  const [name, setName] = useState(filename || "rahmad-haris-cv.pdf");
  const [sizeText, setSizeText] = useState(size);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const upload = async (file) => {
    if (!file) return;
    if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) {
      setErr("CV harus berupa file PDF.");
      return;
    }
    setBusy(true); setErr("");
    try {
      const prepared = await prepareFile(file);
      const res = await fetch("/api/admin/media", {
        method: "POST", headers: {"Content-Type": "application/json"},
        body: JSON.stringify({key: mediaKey, ...prepared}),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Upload failed.");
      setUrl(data.url); setHas(true);
      setName(file.name);
      setSizeText(data.size ? `${Math.round(data.size / 1024)} KB` : "");
    } catch (e) {
      setErr(e.message || "Upload failed.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const remove = async () => {
    if (!window.confirm("Hapus CV yang diunggah? Situs kembali memakai file statis.")) return;
    setBusy(true); setErr("");
    try {
      const res = await fetch(`/api/admin/media?key=${encodeURIComponent(mediaKey)}`, {method: "DELETE"});
      if (!res.ok) throw new Error("Could not remove the CV.");
      setUrl("/rahmad-haris-cv.pdf"); setHas(false);
      setName("rahmad-haris-cv.pdf"); setSizeText("");
    } catch (e) {
      setErr(e.message || "Could not remove the CV.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ad-field">
      <span className="ad-field-label">File CV (PDF)</span>
      <div style={{display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", border: "1px solid var(--ad-line)", borderRadius: 8, padding: "12px 14px", background: "var(--ad-soft)"}}>
        <span style={{width: 34, height: 40, borderRadius: 4, background: "#fff", border: "1px solid var(--ad-line-strong)", display: "grid", placeItems: "center", fontSize: 9, fontWeight: 700, letterSpacing: ".04em"}}>PDF</span>
        <span style={{minWidth: 0, flex: 1}}>
          <b style={{display: "block", fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"}}>{name}</b>
          <small style={{fontSize: 12, color: "var(--ad-muted)"}}>{sizeText ? `${sizeText} · ` : ""}{has ? "diunggah ke database" : "file statis di /public"}</small>
        </span>
        <a className="ad-btn small" href={url} target="_blank" rel="noreferrer">Buka ↗</a>
        <button type="button" className="ad-btn small" onClick={() => fileRef.current?.click()} disabled={busy}>{has ? "Ganti" : "Unggah PDF"}</button>
        {has && <button type="button" className="ad-btn small danger" onClick={remove} disabled={busy}>Hapus</button>}
        <input ref={fileRef} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => upload(e.target.files?.[0])} />
      </div>
      {busy && <small>Mengunggah…</small>}
      {err && <p className="ad-error">{err}</p>}
    </div>
  );
}

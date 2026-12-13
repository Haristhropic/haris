"use client";
// CV file slot: upload a PDF, see the current file, replace or remove it.
import {useRef, useState} from "react";
import {prepareFile} from "@/lib/client/client-image";
import {formatBytes} from "@/lib/media";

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
      setSizeText(formatBytes(data.size));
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
      <div className="ad-file">
        <span className="ad-file-mark">PDF</span>
        <span className="ad-file-info">
          <b>{name}</b>
          <small>{sizeText ? `${sizeText} · ` : ""}{has ? "tersimpan di database" : "file statis di /public"}</small>
        </span>
        <a className="ad-btn small" href={url} target="_blank" rel="noreferrer">Buka ↗</a>
        <button type="button" className="ad-btn small" onClick={() => fileRef.current?.click()} disabled={busy}>
          {has ? "Ganti" : "Unggah PDF"}
        </button>
        {has && <button type="button" className="ad-btn small danger" onClick={remove} disabled={busy}>Hapus</button>}
        <input ref={fileRef} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => upload(e.target.files?.[0])} />
      </div>
      {busy && <small>Mengunggah…</small>}
      {err && <p className="ad-error">{err}</p>}
    </div>
  );
}

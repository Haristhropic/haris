"use client";
// Shared machinery for the list editors (projects, notes): expandable item
// state, per-item busy/msg, baseline dirty tracking, and the toolbar/item/
// foot chrome. Each editor supplies only its fields and its save payload;
// ContentEditor (a singleton settings object) intentionally does not use
// the list hook.
import {useMemo, useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {rowUrl} from "@/lib/media";
import {isValidSlug} from "@/lib/vocabulary";

export const fmtDate = (d) =>
  d ? new Intl.DateTimeFormat("id-ID", {day: "numeric", month: "short", year: "numeric"}).format(new Date(d)) : "";

export function Thumb({src, alt = ""}) {
  const [bad, setBad] = useState(false);
  if (!src || bad) return <span className="ad-thumb empty" aria-hidden="true">—</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="ad-thumb" src={src} alt={alt} loading="lazy" onError={() => setBad(true)} />;
}

export function useMediaMap(media) {
  return useMemo(() => Object.fromEntries(media.map((r) => [r.key, rowUrl(r)])), [media]);
}

export function slugTitleError(item) {
  if (!isValidSlug(item.slug)) return "Slug wajib: huruf kecil, angka, tanda hubung.";
  if (!item.title.trim()) return "Judul wajib diisi.";
  return null;
}

export function useEditableList(initial, prepareRow = () => ({})) {
  const router = useRouter();
  const [items, setItems] = useState(() =>
    initial.map((x) => ({...x, ...prepareRow(x), _key: x.slug})));
  const [open, setOpen] = useState(() => new Set(initial[0] ? [initial[0].slug] : []));
  const [msg, setMsg] = useState({});
  const [busy, setBusy] = useState({});
  const [q, setQ] = useState("");
  const [baseline, setBaseline] = useState(() =>
    Object.fromEntries(initial.map((x) => [x.slug, JSON.stringify({...x, ...prepareRow(x), _key: x.slug})])));

  const hasDraft = items.some((x) => x._key === "__new");
  const patch = (key, fields) =>
    setItems((xs) => xs.map((x) => (x._key === key ? {...x, ...fields} : x)));
  const toggle = (key) =>
    setOpen((s) => { const n = new Set(s); n.has(key) ? n.delete(key) : n.add(key); return n; });
  const addDraft = (blankItem) => {
    setItems((xs) => [blankItem, ...xs]);
    setOpen((s) => new Set(s).add("__new"));
  };
  const dirty = (x) => x._key === "__new" || JSON.stringify(x) !== baseline[x.slug];
  const setItemMsg = (key, t, text) => setMsg((m) => ({...m, [key]: {t, text}}));
  const setItemBusy = (key, v) => setBusy((b) => ({...b, [key]: v}));

  // After a successful POST: mark saved, swap in the normalized row (its
  // _key becomes the slug), move the open state, and reset the baseline.
  const completeSave = (key, normalized) => {
    setItemMsg(key, "ok", "Tersimpan");
    setItems((xs) => xs.map((x) => (x._key === key ? normalized : x)));
    if (key !== normalized._key) setOpen((s) => { const n = new Set(s); n.delete(key); n.add(normalized._key); return n; });
    setBaseline((b) => ({...b, [normalized._key]: JSON.stringify(normalized)}));
    router.refresh();
  };
  const completeRemove = (key) => {
    setItems((xs) => xs.filter((x) => x._key !== key));
    router.refresh();
  };

  return {items, open, msg, busy, q, setQ, hasDraft, patch, toggle, addDraft, dirty, setItemMsg, setItemBusy, completeSave, completeRemove};
}

export function EditorToolbar({q, onQ, searchPlaceholder, searchLabel, newLabel, hasDraft, onNew, children}) {
  return (
    <div className="ad-toolbar">
      <input className="ad-search" value={q} onChange={(e) => onQ(e.target.value)} placeholder={searchPlaceholder} aria-label={searchLabel} />
      {children}
      <button type="button" className="ad-btn primary" disabled={hasDraft} onClick={onNew}>{newLabel}</button>
    </div>
  );
}

export function ItemShell({isOpen, onToggle, head, children}) {
  return (
    <>
      <button type="button" className="ad-item-head" onClick={onToggle} aria-expanded={isOpen}>
        {head}
        <svg className="ad-chev" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m5 8 5 5 5-5"/></svg>
      </button>
      {isOpen && <div className="ad-item-body">{children}</div>}
    </>
  );
}

export function ItemFoot({busy, savingLabel, saveLabel, viewHref, viewLabel, onSave, onRemove, msg, isDirty, cleanText}) {
  return (
    <div className="ad-item-foot">
      <button type="button" className="ad-btn primary" onClick={onSave} disabled={busy}>
        {busy ? savingLabel : saveLabel}
      </button>
      {viewHref && <Link className="ad-btn" href={viewHref} target="_blank">{viewLabel}</Link>}
      {onRemove && <button type="button" className="ad-btn danger" onClick={onRemove}>Hapus</button>}
      <span style={{flex: 1}} />
      {msg ? <p className={msg.t === "ok" ? "ad-ok" : "ad-error"}>{msg.text}</p>
        : isDirty ? <p className="ad-dirty">Perubahan belum disimpan</p>
        : <p className="ad-clean">{cleanText}</p>}
    </div>
  );
}

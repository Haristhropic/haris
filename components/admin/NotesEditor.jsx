"use client";
// Notes editor: article fields plus the markdown-lite body and cover image.
import {useMemo, useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {CATEGORIES} from "./constants";
import ImageSlot from "./ImageSlot";

const blank = () => ({_key: "__new", slug: "", title: "", meta: "", description: "", lead: "", category: "websites", position: 0, tags: "Field notes", body: ""});
const medUrl = (r) => `/api/media/${r.key}?v=${Math.floor(new Date(r.updated_at).getTime() / 1000)}`;
const fmt = (d) => (d ? new Intl.DateTimeFormat("id-ID", {day: "numeric", month: "short", year: "numeric"}).format(new Date(d)) : "");
const slugOk = (s) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);

function Thumb({src}) {
  const [bad, setBad] = useState(false);
  if (!src || bad) return <span className="ad-thumb empty" aria-hidden="true">—</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="ad-thumb" src={src} alt="" loading="lazy" onError={() => setBad(true)} />;
}

export default function NotesEditor({initial, media}) {
  const router = useRouter();
  const [items, setItems] = useState(initial.map((n) => ({...n, _key: n.slug})));
  const [open, setOpen] = useState(() => new Set(initial[0] ? [initial[0].slug] : []));
  const [msg, setMsg] = useState({});
  const [busy, setBusy] = useState({});
  const [q, setQ] = useState("");
  const [baseline, setBaseline] = useState(() => Object.fromEntries(initial.map((n) => [n.slug, JSON.stringify({...n, _key: n.slug})])));
  const mediaMap = useMemo(() => Object.fromEntries(media.map((r) => [r.key, medUrl(r)])), [media]);
  const [covers, setCovers] = useState(() =>
    Object.fromEntries(initial.map((n) => [n.slug, mediaMap[`note/${n.slug}`] || `/notes/${n.slug}.jpg`])));

  const hasDraft = items.some((n) => n._key === "__new");
  const patch = (key, fields) => setItems((ns) => ns.map((n) => (n._key === key ? {...n, ...fields} : n)));
  const toggle = (key) => setOpen((s) => { const n = new Set(s); n.has(key) ? n.delete(key) : n.add(key); return n; });
  const visible = items.filter((n) => {
    const needle = q.trim().toLowerCase();
    return !needle || `${n.title} ${n.slug}`.toLowerCase().includes(needle);
  });

  const save = async (n) => {
    const key = n._key;
    if (!slugOk(n.slug)) return setMsg((m) => ({...m, [key]: {t: "e", text: "Slug wajib: huruf kecil, angka, tanda hubung."}}));
    if (!n.title.trim()) return setMsg((m) => ({...m, [key]: {t: "e", text: "Judul wajib diisi."}}));
    setBusy((b) => ({...b, [key]: true}));
    const res = await fetch("/api/admin/notes", {
      method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(n),
    });
    const data = await res.json().catch(() => ({}));
    setBusy((b) => ({...b, [key]: false}));
    if (!res.ok) return setMsg((m) => ({...m, [key]: {t: "e", text: data.error || "Gagal menyimpan."}}));
    setMsg((m) => ({...m, [key]: {t: "ok", text: "Tersimpan ✓"}}));
    const normalized = {...n, _key: n.slug};
    setItems((ns) => ns.map((x) => (x._key === key ? normalized : x)));
    if (key !== n.slug) setOpen((s) => { const t = new Set(s); t.delete(key); t.add(n.slug); return t; });
    setBaseline((b) => ({...b, [n.slug]: JSON.stringify(normalized)}));
    router.refresh();
  };

  const remove = async (n) => {
    if (!window.confirm(`Hapus note "${n.title}" dari situs?`)) return;
    const res = await fetch(`/api/admin/notes?slug=${encodeURIComponent(n.slug)}`, {method: "DELETE"});
    if (!res.ok) return setMsg((m) => ({...m, [n._key]: {t: "e", text: "Gagal menghapus."}}));
    setItems((ns) => ns.filter((x) => x._key !== n._key));
    router.refresh();
  };

  const dirty = (n) => n._key === "__new" || JSON.stringify(n) !== baseline[n.slug];

  return (
    <>
      <div className="ad-card" style={{marginBottom: 14}}>
        <div className="ad-card-body" style={{display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center"}}>
          <input style={{flex: 1, minWidth: 180, height: 34, border: "1px solid var(--ad-line-strong)", borderRadius: 7, padding: "0 10px", font: "inherit", fontSize: 13.5}}
            value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari note…" aria-label="Cari note" />
          <button type="button" className="ad-btn primary" disabled={hasDraft}
            onClick={() => { if (hasDraft) return; setItems((ns) => [{...blank()}, ...ns]); setOpen((s) => new Set(s).add("__new")); }}>
            + Tambah note
          </button>
        </div>
      </div>

      <div className="ad-list">
        {visible.length === 0 && <p className="ad-empty">Tidak ada note yang cocok.</p>}
        {visible.map((n) => {
          const key = n._key;
          const isNew = key === "__new";
          const isOpen = open.has(key);
          const slugReady = slugOk(n.slug);
          const m = msg[key];
          return (
            <article key={key} className={`ad-item${isOpen ? " open" : ""}`}>
              <button type="button" className="ad-item-head" onClick={() => toggle(key)} aria-expanded={isOpen}>
                <Thumb src={covers[n.slug] || mediaMap[`note/${n.slug}`] || (n.slug ? `/notes/${n.slug}.jpg` : "")} />
                <span className="ad-item-id"><b>{n.title || (isNew ? "Note baru" : n.slug)}</b><span>{n.slug || "slug-belum-diisi"}</span></span>
                <span className="ad-badge">{n.category}</span>
                <span className="ad-row-time">{fmt(n.updated_at)}</span>
                <svg className="ad-chev" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m5 8 5 5 5-5"/></svg>
              </button>

              {isOpen && (
                <div className="ad-item-body">
                  <div className="ad-sec">
                    <h3>Informasi</h3>
                    <div className="ad-stack">
                      <div className="ad-grid2">
                        <div className="ad-field"><label>Judul</label><input value={n.title} onChange={(e) => patch(key, {title: e.target.value})} /></div>
                        <div className="ad-field"><label>Slug</label>
                          {isNew
                            ? <input value={n.slug} placeholder="judul-note" onChange={(e) => patch(key, {slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-")})} />
                            : <input value={n.slug} readOnly style={{background: "var(--ad-soft)", color: "var(--ad-muted)"}} />}
                        </div>
                      </div>
                      <div className="ad-grid3">
                        <div className="ad-field"><label>Kategori</label>
                          <select value={n.category} onChange={(e) => patch(key, {category: e.target.value})}>
                            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>
                        <div className="ad-field"><label>Meta <small>tanggal · waktu baca</small></label>
                          <input value={n.meta} placeholder="28 November 2026 · 5 min read" onChange={(e) => patch(key, {meta: e.target.value})} />
                        </div>
                        <div className="ad-field"><label>Urutan</label><input type="number" value={n.position} onChange={(e) => patch(key, {position: Number(e.target.value)})} /></div>
                      </div>
                      <div className="ad-field"><label>Deskripsi kartu <small>tampil di daftar notes</small></label>
                        <textarea rows={2} value={n.description} onChange={(e) => patch(key, {description: e.target.value})} />
                      </div>
                      <div className="ad-field"><label>Lead <small>paragraf pembuka di halaman artikel</small></label>
                        <textarea rows={2} value={n.lead} onChange={(e) => patch(key, {lead: e.target.value})} />
                      </div>
                      <div className="ad-field"><label>Tag <small>pisahkan dengan " · "</small></label>
                        <input value={n.tags} onChange={(e) => patch(key, {tags: e.target.value})} />
                      </div>
                    </div>
                  </div>

                  <div className="ad-sec">
                    <h3>Isi artikel <span>format: paragraf kosong antar blok, ## judul, - daftar, &gt; kutipan, ![caption](gambar)</span></h3>
                    <div className="ad-field">
                      <textarea rows={18} value={n.body} onChange={(e) => patch(key, {body: e.target.value})}
                        style={{fontFamily: "ui-monospace,SFMono-Regular,Menlo,monospace", fontSize: 12.5, lineHeight: 1.6}} />
                    </div>
                  </div>

                  <div className="ad-sec">
                    <h3>Gambar sampul</h3>
                    {!slugReady && <p className="ad-hint">Isi slug dulu, lalu unggah gambar.</p>}
                    <div style={{maxWidth: 380}}>
                      <ImageSlot label="Cover" mediaKey={slugReady ? `note/${n.slug}` : ""}
                        fallback={slugReady ? `/notes/${n.slug}.jpg` : ""} apiUrl={slugReady ? (mediaMap[`note/${n.slug}`] || "") : ""}
                        onSaved={(url) => setCovers((c) => ({...c, [n.slug]: url}))} />
                    </div>
                  </div>

                  <div className="ad-card-foot" style={{margin: "18px -18px -18px", borderTop: "1px solid var(--ad-line)"}}>
                    <button type="button" className="ad-btn primary" onClick={() => save(n)} disabled={busy[key]}>
                      {busy[key] ? "Menyimpan…" : isNew ? "Simpan note baru" : "Simpan perubahan"}
                    </button>
                    {!isNew && <Link className="ad-btn" href={`/notes/${n.slug}`} target="_blank">Lihat artikel ↗</Link>}
                    {!isNew && <button type="button" className="ad-btn danger" onClick={() => remove(n)}>Hapus</button>}
                    <span style={{flex: 1}} />
                    {m ? <p className={m.t === "ok" ? "ad-ok" : "ad-error"}>{m.text}</p>
                      : dirty(n) ? <p className="ad-hint">Perubahan belum disimpan</p>
                      : <p className="ad-hint">{fmt(n.updated_at) ? `Terakhir disimpan ${fmt(n.updated_at)}` : ""}</p>}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}

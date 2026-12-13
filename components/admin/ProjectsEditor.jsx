"use client";
// Projects editor: expandable rows with every field the public case study
// page renders, plus per-slot image uploads (6 desktop, 5 mobile).
import {useMemo, useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {CATEGORIES} from "./constants";
import ImageSlot from "./ImageSlot";

const blank = () => ({
  _key: "__new", slug: "", title: "", description: "", role: "", year: "2026", industry: "",
  accent: "#171717", category: "websites", status: "launched", position: 0,
  overview: "", platform: "", deliverables: "", website: "",
  story: ["", "", ""], outcomes: ["", "", "", ""],
});

const medUrl = (r) => `/api/media/${r.key}?v=${Math.floor(new Date(r.updated_at).getTime() / 1000)}`;
const fmt = (d) => (d ? new Intl.DateTimeFormat("id-ID", {day: "numeric", month: "short", year: "numeric"}).format(new Date(d)) : "");
const slugOk = (s) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);

function Thumb({src, alt}) {
  const [bad, setBad] = useState(false);
  if (!src || bad) return <span className="ad-thumb empty" aria-hidden="true">—</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="ad-thumb" src={src} alt={alt} loading="lazy" onError={() => setBad(true)} />;
}

const pad = (arr, n) => Array.from({length: n}, (_, i) => (Array.isArray(arr) ? arr[i] || "" : ""));

export default function ProjectsEditor({initial, media}) {
  const router = useRouter();
  const [items, setItems] = useState(initial.map((p) => ({
    ...p, _key: p.slug, story: pad(p.story, 3), outcomes: pad(p.outcomes, 4),
  })));
  const [open, setOpen] = useState(() => new Set(initial[0] ? [initial[0].slug] : []));
  const [msg, setMsg] = useState({});
  const [busy, setBusy] = useState({});
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [baseline, setBaseline] = useState(() =>
    Object.fromEntries(initial.map((p) => [p.slug, JSON.stringify({...p, _key: p.slug, story: pad(p.story, 3), outcomes: pad(p.outcomes, 4)})])));

  const mediaMap = useMemo(
    () => Object.fromEntries(media.map((r) => [r.key, medUrl(r)])),
    [media],
  );
  const [covers, setCovers] = useState(() =>
    Object.fromEntries(initial.map((p) => [p.slug, mediaMap[`project/${p.slug}/1`] || `/shots/${p.slug}-1.jpg`])));

  const hasDraft = items.some((p) => p._key === "__new");
  const patch = (key, fields) =>
    setItems((ps) => ps.map((p) => (p._key === key ? {...p, ...fields} : p)));

  const visible = items.filter((p) => {
    if (filter !== "all" && p.status !== filter) return false;
    const needle = q.trim().toLowerCase();
    return !needle || `${p.title} ${p.slug} ${p.industry}`.toLowerCase().includes(needle);
  });

  const toggle = (key) =>
    setOpen((s) => { const n = new Set(s); n.has(key) ? n.delete(key) : n.add(key); return n; });

  const save = async (p) => {
    const key = p._key;
    if (!slugOk(p.slug)) return setMsg((m) => ({...m, [key]: {t: "e", text: "Slug wajib: huruf kecil, angka, tanda hubung."}}));
    if (!p.title.trim()) return setMsg((m) => ({...m, [key]: {t: "e", text: "Judul wajib diisi."}}));
    setBusy((b) => ({...b, [key]: true}));
    const payload = {...p, story: p.story.filter((s) => s.trim()), outcomes: p.outcomes.filter((s) => s.trim())};
    const res = await fetch("/api/admin/projects", {
      method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    setBusy((b) => ({...b, [key]: false}));
    if (!res.ok) return setMsg((m) => ({...m, [key]: {t: "e", text: data.error || "Gagal menyimpan."}}));
    setMsg((m) => ({...m, [key]: {t: "ok", text: "Tersimpan ✓"}}));
    const normalized = {...p, story: pad(payload.story, 3), outcomes: pad(payload.outcomes, 4), _key: p.slug};
    setItems((ps) => ps.map((x) => (x._key === key ? normalized : x)));
    if (key !== p.slug) setOpen((s) => { const n = new Set(s); n.delete(key); n.add(p.slug); return n; });
    setBaseline((b) => ({...b, [p.slug]: JSON.stringify(normalized)}));
    router.refresh();
  };

  const remove = async (p) => {
    if (!window.confirm(`Hapus project "${p.title}" dari situs? Tindakan ini tidak bisa dibatalkan.`)) return;
    const res = await fetch(`/api/admin/projects?slug=${encodeURIComponent(p.slug)}`, {method: "DELETE"});
    if (!res.ok) return setMsg((m) => ({...m, [p._key]: {t: "e", text: "Gagal menghapus."}}));
    setItems((ps) => ps.filter((x) => x._key !== p._key));
    router.refresh();
  };

  const dirty = (p) => p._key === "__new" || JSON.stringify(p) !== baseline[p.slug];

  return (
    <>
      <div className="ad-card" style={{marginBottom: 14}}>
        <div className="ad-card-body" style={{display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center"}}>
          <input className="ad-input" style={{flex: 1, minWidth: 180, height: 34, border: "1px solid var(--ad-line-strong)", borderRadius: 7, padding: "0 10px", font: "inherit", fontSize: 13.5}}
            value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari project…" aria-label="Cari project" />
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter status"
            style={{height: 34, border: "1px solid var(--ad-line-strong)", borderRadius: 7, padding: "0 8px", font: "inherit", fontSize: 13}}>
            <option value="all">Semua status</option>
            <option value="launched">Launched</option>
            <option value="building">Currently building</option>
          </select>
          <button type="button" className="ad-btn primary" disabled={hasDraft}
            onClick={() => { if (hasDraft) return; const p = blank(); setItems((ps) => [p, ...ps]); setOpen((s) => new Set(s).add("__new")); }}>
            + Tambah project
          </button>
        </div>
      </div>

      <div className="ad-list">
        {visible.length === 0 && <p className="ad-empty">Tidak ada project yang cocok.</p>}
        {visible.map((p) => {
          const key = p._key;
          const isNew = key === "__new";
          const isOpen = open.has(key);
          const slugReady = slugOk(p.slug);
          const m = msg[key];
          return (
            <article key={key} className={`ad-item${isOpen ? " open" : ""}`}>
              <button type="button" className="ad-item-head" onClick={() => toggle(key)} aria-expanded={isOpen}>
                <Thumb src={covers[p.slug] || mediaMap[`project/${p.slug}/1`] || (p.slug ? `/shots/${p.slug}-1.jpg` : "")} alt="" />
                <span className="ad-item-id">
                  <b>{p.title || (isNew ? "Project baru" : p.slug)}</b>
                  <span>{p.slug || "slug-belum-diisi"}{isNew ? " · belum disimpan" : ""}</span>
                </span>
                <span className={`ad-badge ${p.status}`}>{p.status === "launched" ? "Launched" : "Building"}</span>
                <span className="ad-badge">{p.category}</span>
                <svg className="ad-chev" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m5 8 5 5 5-5"/></svg>
              </button>

              {isOpen && (
                <div className="ad-item-body">
                  <div className="ad-sec">
                    <h3>Informasi <span>{isNew ? "Slug dipakai untuk URL /work/slug dan nama file gambar." : "Slug tidak bisa diubah setelah dibuat."}</span></h3>
                    <div className="ad-stack">
                      <div className="ad-grid2">
                        <div className="ad-field">
                          <label htmlFor={`${key}-title`}>Judul</label>
                          <input id={`${key}-title`} value={p.title} onChange={(e) => patch(key, {title: e.target.value})} />
                        </div>
                        <div className="ad-field">
                          <label htmlFor={`${key}-slug`}>Slug</label>
                          {isNew ? (
                            <input id={`${key}-slug`} value={p.slug} placeholder="nama-project" onChange={(e) => patch(key, {slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-")})} />
                          ) : (
                            <input id={`${key}-slug`} value={p.slug} readOnly style={{background: "var(--ad-soft)", color: "var(--ad-muted)"}} />
                          )}
                        </div>
                      </div>
                      <div className="ad-field">
                        <label htmlFor={`${key}-desc`}>Deskripsi singkat <small>tampil di daftar work dan home</small></label>
                        <textarea id={`${key}-desc`} rows={3} value={p.description} onChange={(e) => patch(key, {description: e.target.value})} />
                      </div>
                      <div className="ad-grid3">
                        <div className="ad-field"><label>Status</label>
                          <select value={p.status} onChange={(e) => patch(key, {status: e.target.value})}>
                            <option value="launched">Launched</option>
                            <option value="building">Currently building</option>
                          </select>
                        </div>
                        <div className="ad-field"><label>Kategori</label>
                          <select value={p.category} onChange={(e) => patch(key, {category: e.target.value})}>
                            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>
                        <div className="ad-field"><label>Urutan <small>0 paling atas</small></label>
                          <input type="number" value={p.position} onChange={(e) => patch(key, {position: Number(e.target.value)})} />
                        </div>
                      </div>
                      <div className="ad-grid3">
                        <div className="ad-field"><label>Industry <small>tampil di kartu</small></label>
                          <input value={p.industry} onChange={(e) => patch(key, {industry: e.target.value})} />
                        </div>
                        <div className="ad-field"><label>Role / kontribusi</label>
                          <input value={p.role} onChange={(e) => patch(key, {role: e.target.value})} />
                        </div>
                        <div className="ad-field"><label>Tahun</label>
                          <input value={p.year} onChange={(e) => patch(key, {year: e.target.value})} />
                        </div>
                      </div>
                      <div className="ad-field" style={{maxWidth: 220}}>
                        <label>Warna aksen</label>
                        <div className="ad-color">
                          <input type="color" value={p.accent} onChange={(e) => patch(key, {accent: e.target.value})} aria-label="Warna aksen" />
                          <input value={p.accent} onChange={(e) => patch(key, {accent: e.target.value})} aria-label="Kode warna aksen" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="ad-sec">
                    <h3>Halaman studi kasus</h3>
                    <div className="ad-stack">
                      <div className="ad-field"><label>Overview <small>paragraf pembuka di halaman detail</small></label>
                        <textarea rows={4} value={p.overview} onChange={(e) => patch(key, {overview: e.target.value})} />
                      </div>
                      <div className="ad-grid3">
                        <div className="ad-field"><label>Platform</label><input value={p.platform} onChange={(e) => patch(key, {platform: e.target.value})} /></div>
                        <div className="ad-field"><label>Deliverables</label><input value={p.deliverables} onChange={(e) => patch(key, {deliverables: e.target.value})} /></div>
                        <div className="ad-field"><label>Website</label><input value={p.website} onChange={(e) => patch(key, {website: e.target.value})} /></div>
                      </div>
                      {["The challenge", "The approach", "The result"].map((label, i) => (
                        <div className="ad-field" key={label}>
                          <label>{label}</label>
                          <textarea rows={3} value={p.story[i] || ""} onChange={(e) => {
                            const story = [...p.story]; story[i] = e.target.value; patch(key, {story});
                          }} />
                        </div>
                      ))}
                      <div className="ad-grid2">
                        {[0, 1, 2, 3].map((i) => (
                          <div className="ad-field" key={i}>
                            <label>Outcome {i + 1}</label>
                            <input value={p.outcomes[i] || ""} onChange={(e) => {
                              const outcomes = [...p.outcomes]; outcomes[i] = e.target.value; patch(key, {outcomes});
                            }} />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="ad-sec">
                    <h3>Gambar <span>otomatis dikompres. Tanpa upload, situs memakai file /shots/{p.slug || "slug"}-…</span></h3>
                    {!slugReady && <p className="ad-hint">Isi slug dulu, lalu unggah gambar.</p>}
                    <div className="ad-slots" style={{marginTop: 8}}>
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <ImageSlot key={`${p.slug}-${n}`} label={`Desktop ${n}`}
                          mediaKey={slugReady ? `project/${p.slug}/${n}` : ""}
                          fallback={slugReady ? `/shots/${p.slug}-${n}.jpg` : ""}
                          apiUrl={slugReady ? (mediaMap[`project/${p.slug}/${n}`] || "") : ""}
                          maxW={1600}
                          onSaved={(url) => n === 1 && setCovers((c) => ({...c, [p.slug]: url}))} />
                      ))}
                    </div>
                    <p className="ad-hint" style={{marginTop: 12}}>Layar mobile (rasio potret):</p>
                    <div className="ad-slots phones" style={{marginTop: 6}}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <ImageSlot key={`${p.slug}-m${n}`} label={`Mobile ${n}`} phone
                          mediaKey={slugReady ? `project/${p.slug}/m${n}` : ""}
                          fallback={slugReady ? `/shots/${p.slug}-m${n}.jpg` : ""}
                          apiUrl={slugReady ? (mediaMap[`project/${p.slug}/m${n}`] || "") : ""}
                          maxW={720} />
                      ))}
                    </div>
                  </div>

                  <div className="ad-card-foot" style={{margin: "18px -18px -18px", borderTop: "1px solid var(--ad-line)"}}>
                    <button type="button" className="ad-btn primary" onClick={() => save(p)} disabled={busy[key]}>
                      {busy[key] ? "Menyimpan…" : isNew ? "Simpan project baru" : "Simpan perubahan"}
                    </button>
                    {!isNew && <Link className="ad-btn" href={`/work/${p.slug}`} target="_blank">Lihat halaman ↗</Link>}
                    {!isNew && <button type="button" className="ad-btn danger" onClick={() => remove(p)}>Hapus</button>}
                    <span style={{flex: 1}} />
                    {m ? <p className={m.t === "ok" ? "ad-ok" : "ad-error"}>{m.text}</p>
                      : dirty(p) ? <p className="ad-hint">Perubahan belum disimpan</p>
                      : <p className="ad-hint">Terakhir disimpan {fmt(p.updated_at)}</p>}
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

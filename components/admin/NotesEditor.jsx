"use client";
// Notes editor: article fields plus the markdown-lite body and cover image.
import {useState} from "react";
import {CATEGORIES, CATEGORY_LABELS, isValidSlug, slugTitleError} from "@/lib/vocabulary";
import ImageSlot from "./ImageSlot";
import {noteCoverKey} from "@/lib/media";
import {fmtDate, Thumb, useMediaMap, useEditableList, EditorToolbar, ItemShell, ItemFoot} from "./editor-shared";

const blank = () => ({_key: "__new", slug: "", title: "", meta: "", description: "", lead: "", category: "websites", position: 0, tags: "Field notes", body: ""});
export default function NotesEditor({initial, media}) {
  const {items, open, msg, busy, q, setQ, hasDraft, patch, toggle, addDraft, dirty, setItemMsg, setItemBusy, completeSave, completeRemove} = useEditableList(initial);
  const mediaMap = useMediaMap(media);
  const [covers, setCovers] = useState(() =>
    Object.fromEntries(initial.map((n) => [n.slug, mediaMap[noteCoverKey(n.slug)] || `/images/notes/${n.slug}.jpg`])));

  const visible = items.filter((n) => {
    const needle = q.trim().toLowerCase();
    return !needle || `${n.title} ${n.slug}`.toLowerCase().includes(needle);
  });

  const save = async (n) => {
    const key = n._key;
    const errText = slugTitleError(n);
    if (errText) return setItemMsg(key, "e", errText);
    setItemBusy(key, true);
    const res = await fetch("/api/admin/notes", {
      method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(n),
    });
    const data = await res.json().catch(() => ({}));
    setItemBusy(key, false);
    if (!res.ok) return setItemMsg(key, "e", data.error || "Gagal menyimpan.");
    completeSave(key, {...n, _key: n.slug});
  };

  const remove = async (n) => {
    if (!window.confirm(`Hapus note "${n.title}" dari situs?`)) return;
    const res = await fetch(`/api/admin/notes?slug=${encodeURIComponent(n.slug)}`, {method: "DELETE"});
    if (!res.ok) return setItemMsg(n._key, "e", "Gagal menghapus.");
    completeRemove(n._key);
  };

  return (
    <>
      <EditorToolbar q={q} onQ={setQ} searchPlaceholder="Cari note…" searchLabel="Cari note"
        newLabel="Note baru" hasDraft={hasDraft}
        onNew={() => { if (hasDraft) return; addDraft(blank()); }} />

      <div className="ad-list">
        {visible.length === 0 && <p className="ad-empty"><b>Kosong</b>Tidak ada note yang cocok dengan pencarian.</p>}
        {visible.map((n) => {
          const key = n._key;
          const isNew = key === "__new";
          const isOpen = open.has(key);
          const slugReady = isValidSlug(n.slug);
          const m = msg[key];
          return (
            <article key={key} className={`ad-item${isOpen ? " open" : ""}`}>
              <ItemShell isOpen={isOpen} onToggle={() => toggle(key)} head={<>
                <Thumb src={covers[n.slug] || mediaMap[noteCoverKey(n.slug)] || (n.slug ? `/images/notes/${n.slug}.jpg` : "")} />
                <span className="ad-item-id"><b>{n.title || (isNew ? "Note baru" : n.slug)}</b><span>{n.slug || "slug-belum-diisi"}</span></span>
                <span className="ad-cat">{n.category}</span>
                <span className="ad-row-time">{fmtDate(n.updated_at)}</span>
              </>}>

                  <div className="ad-sec">
                    <h3>Informasi</h3>
                    <div className="ad-stack">
                      <div className="ad-grid2">
                        <div className="ad-field"><label>Judul</label><input value={n.title} onChange={(e) => patch(key, {title: e.target.value})} /></div>
                        <div className="ad-field"><label>Slug</label>
                          {isNew
                            ? <input value={n.slug} placeholder="judul-note" onChange={(e) => patch(key, {slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-")})} />
                            : <input value={n.slug} readOnly />}
                        </div>
                      </div>
                      <div className="ad-grid3">
                        <div className="ad-field"><label>Kategori</label>
                          <select value={n.category} onChange={(e) => patch(key, {category: e.target.value})}>
                            {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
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
                    <h3>Isi artikel <span>Paragraf kosong antar blok · ## judul · - daftar · &gt; kutipan · ![caption](gambar)</span></h3>
                    <div className="ad-field">
                      <textarea className="ad-body-input" rows={18} value={n.body} onChange={(e) => patch(key, {body: e.target.value})} />
                    </div>
                  </div>

                  <div className="ad-sec">
                    <h3>Gambar sampul</h3>
                    {!slugReady && <p className="ad-hint">Isi slug dulu, lalu unggah gambar.</p>}
                    <div style={{maxWidth: 380}}>
                      <ImageSlot label="Cover" mediaKey={slugReady ? noteCoverKey(n.slug) : ""}
                        fallback={slugReady ? `/images/notes/${n.slug}.jpg` : ""} apiUrl={slugReady ? (mediaMap[noteCoverKey(n.slug)] || "") : ""}
                        onSaved={(url) => setCovers((c) => ({...c, [n.slug]: url}))} />
                    </div>
                  </div>

                  <ItemFoot busy={busy[key]} savingLabel="Menyimpan…" saveLabel={isNew ? "Simpan note baru" : "Simpan perubahan"}
                    viewHref={isNew ? null : `/notes/${n.slug}`} viewLabel="Lihat artikel ↗"
                    onSave={() => save(n)} onRemove={isNew ? null : () => remove(n)}
                    msg={m} isDirty={dirty(n)} cleanText={fmtDate(n.updated_at) ? `Disimpan ${fmtDate(n.updated_at)}` : ""} />
              </ItemShell>
            </article>
          );
        })}
      </div>
    </>
  );
}

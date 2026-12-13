"use client";
// Projects editor: expandable rows with every field the public case study
// page renders, plus per-slot image uploads (6 desktop, 5 mobile).
import {useState} from "react";
import {CATEGORIES, CATEGORY_LABELS, isValidSlug} from "@/lib/vocabulary";
import ImageSlot from "./ImageSlot";
import {projectShotKey, projectPhoneKey} from "@/lib/media";
import {shotsFor, phonesFor} from "@/lib/fallback";
import {fmtDate, Thumb, useMediaMap, useEditableList, slugTitleError, EditorToolbar, ItemShell, ItemFoot} from "./editor-shared";

const blank = () => ({
  _key: "__new", slug: "", title: "", description: "", role: "", year: "2026", industry: "",
  accent: "#171717", category: "websites", status: "launched", position: 0,
  overview: "", platform: "", deliverables: "", website: "",
  story: ["", "", ""], outcomes: ["", "", "", ""],
});

const pad = (arr, n) => Array.from({length: n}, (_, i) => (Array.isArray(arr) ? arr[i] || "" : ""));

export default function ProjectsEditor({initial, media}) {
  const {items, open, msg, busy, q, setQ, hasDraft, patch, toggle, addDraft, dirty, setItemMsg, setItemBusy, completeSave, completeRemove} =
    useEditableList(initial, (p) => ({story: pad(p.story, 3), outcomes: pad(p.outcomes, 4)}));
  const [filter, setFilter] = useState("all");
  const mediaMap = useMediaMap(media);
  const [covers, setCovers] = useState(() =>
    Object.fromEntries(initial.map((p) => [p.slug, mediaMap[projectShotKey(p.slug, 1)] || shotsFor(p.slug)[0]])));

  const visible = items.filter((p) => {
    if (filter !== "all" && p.status !== filter) return false;
    const needle = q.trim().toLowerCase();
    return !needle || `${p.title} ${p.slug} ${p.industry}`.toLowerCase().includes(needle);
  });

  const save = async (p) => {
    const key = p._key;
    const errText = slugTitleError(p);
    if (errText) return setItemMsg(key, "e", errText);
    setItemBusy(key, true);
    const payload = {...p, story: p.story.filter((s) => s.trim()), outcomes: p.outcomes.filter((s) => s.trim())};
    const res = await fetch("/api/admin/projects", {
      method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    setItemBusy(key, false);
    if (!res.ok) return setItemMsg(key, "e", data.error || "Gagal menyimpan.");
    completeSave(key, {...p, story: pad(payload.story, 3), outcomes: pad(payload.outcomes, 4), _key: p.slug});
  };

  const remove = async (p) => {
    if (!window.confirm(`Hapus project "${p.title}" dari situs? Tindakan ini tidak bisa dibatalkan.`)) return;
    const res = await fetch(`/api/admin/projects?slug=${encodeURIComponent(p.slug)}`, {method: "DELETE"});
    if (!res.ok) return setItemMsg(p._key, "e", "Gagal menghapus.");
    completeRemove(p._key);
  };

  return (
    <>
      <EditorToolbar q={q} onQ={setQ} searchPlaceholder="Cari project…" searchLabel="Cari project"
        newLabel="Project baru" hasDraft={hasDraft}
        onNew={() => { if (hasDraft) return; addDraft(blank()); }}>
        <select className="ad-select" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter status">
          <option value="all">Semua status</option>
          <option value="launched">Launched</option>
          <option value="building">Currently building</option>
        </select>
      </EditorToolbar>

      <div className="ad-list">
        {visible.length === 0 && <p className="ad-empty"><b>Kosong</b>Tidak ada project yang cocok dengan pencarian.</p>}
        {visible.map((p) => {
          const key = p._key;
          const isNew = key === "__new";
          const isOpen = open.has(key);
          const slugReady = isValidSlug(p.slug);
          const m = msg[key];
          return (
            <article key={key} className={`ad-item${isOpen ? " open" : ""}`}>
              <ItemShell isOpen={isOpen} onToggle={() => toggle(key)} head={<>
                <Thumb src={covers[p.slug] || mediaMap[projectShotKey(p.slug, 1)] || (p.slug ? shotsFor(p.slug)[0] : "")} alt="" />
                <span className="ad-item-id">
                  <b>{p.title || (isNew ? "Project baru" : p.slug)}</b>
                  <span>{p.slug || "slug-belum-diisi"}{isNew ? " · belum disimpan" : ""}</span>
                </span>
                <span className={`ad-status ${p.status}`}>{p.status === "launched" ? "Launched" : "Building"}</span>
                <span className="ad-cat">{p.category}</span>
              </>}>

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
                            <input id={`${key}-slug`} value={p.slug} readOnly />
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
                            {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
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
                    <h3>Gambar <span>Dikompres otomatis. Tanpa unggahan, situs memakai file bawaan.</span></h3>
                    {!slugReady && <p className="ad-hint">Isi slug dulu, lalu unggah gambar.</p>}
                    <div className="ad-slots">
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <ImageSlot key={`${p.slug}-${n}`} label={`Desktop ${n}`}
                          mediaKey={slugReady ? projectShotKey(p.slug, n) : ""}
                          fallback={slugReady ? shotsFor(p.slug)[n - 1] : ""}
                          apiUrl={slugReady ? (mediaMap[projectShotKey(p.slug, n)] || "") : ""}
                          maxW={1600}
                          onSaved={(url) => n === 1 && setCovers((c) => ({...c, [p.slug]: url}))} />
                      ))}
                    </div>
                    <p className="ad-hint" style={{margin: "20px 0 8px"}}>Layar mobile — rasio potret</p>
                    <div className="ad-slots phones">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <ImageSlot key={`${p.slug}-m${n}`} label={`Mobile ${n}`} phone
                          mediaKey={slugReady ? projectPhoneKey(p.slug, n) : ""}
                          fallback={slugReady ? phonesFor(p.slug)[n - 1] : ""}
                          apiUrl={slugReady ? (mediaMap[projectPhoneKey(p.slug, n)] || "") : ""}
                          maxW={720} />
                      ))}
                    </div>
                  </div>

                  <ItemFoot busy={busy[key]} savingLabel="Menyimpan…" saveLabel={isNew ? "Simpan project baru" : "Simpan perubahan"}
                    viewHref={isNew ? null : `/work/${p.slug}`} viewLabel="Lihat halaman ↗"
                    onSave={() => save(p)} onRemove={isNew ? null : () => remove(p)}
                    msg={m} isDirty={dirty(p)} cleanText={`Disimpan ${fmtDate(p.updated_at)}`} />
              </ItemShell>
            </article>
          );
        })}
      </div>
    </>
  );
}

"use client";
// Site-wide content editor: identity and links, hero, about, contact copy,
// footer and the CV file. Saves one settings object to the database.
import {useState} from "react";
import {useRouter} from "next/navigation";
import ImageSlot from "./ImageSlot";
import CvSlot from "./CvSlot";
import ListEditor from "./ListEditor";
import {PORTRAIT_KEY, CV_KEY} from "@/lib/media";
import {useMediaMap} from "./editor-shared";

const TABS = ["Identitas", "Hero", "About", "Kontak", "Footer", "CV & foto"];

function setIn(obj, path, value) {
  if (path.length === 1) return {...obj, [path[0]]: value};
  const [k, ...rest] = path;
  return {...obj, [k]: setIn(obj[k] ?? {}, rest, value)};
}

function payload(s) {
  return {
    identity: {
      name: s.identity.name, role: s.identity.role, email: s.identity.email,
      linkedin: s.identity.linkedin, linkedinLabel: s.identity.linkedinLabel,
      github: s.identity.github, githubLabel: s.identity.githubLabel,
      location: s.identity.location, availability: s.identity.availability, menuMeta: s.identity.menuMeta,
    },
    hero: {lines: s.hero.lines, bio: s.hero.bio},
    about: {
      headline: s.about.headline, paragraphs: s.about.paragraphs, locationLine2: s.about.locationLine2,
      outcomes: s.about.outcomes, clients: s.about.clients,
    },
    contact: {intro: s.contact.intro, statement: s.contact.statement, topics: s.contact.topics, budgets: s.contact.budgets},
    footer: {cta: s.footer.cta, note: s.footer.note, copyright: s.footer.copyright},
    cv: {
      format: s.cv.format, size: s.cv.size, language: s.cv.language,
      updated: s.cv.updated, summary: s.cv.summary,
    },
  };
}

export default function ContentEditor({initial, media}) {
  const router = useRouter();
  const [tab, setTab] = useState("Identitas");
  const [s, setS] = useState(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(payload(initial)));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const mediaMap = useMediaMap(media);
  const update = (path, value) => { setS((prev) => setIn(prev, path, value)); setMsg(""); };
  const dirty = JSON.stringify(payload(s)) !== saved;

  const save = async () => {
    setBusy(true); setErr(""); setMsg("");
    const body = payload(s);
    const res = await fetch("/api/admin/settings", {
      method: "PUT", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setErr(data.error || "Gagal menyimpan."); return; }
    setSaved(JSON.stringify(body));
    setMsg("Tersimpan. Situs sudah diperbarui.");
    router.refresh();
  };

  return (
    <>
      <div className="ad-tabs" role="tablist" aria-label="Bagian konten">
        {TABS.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      <div className="ad-card">
        <div className="ad-card-body">
          {tab === "Identitas" && (
            <div className="ad-sec">
              <h3>Identitas &amp; tautan <span>dipakai di footer, about, kontak, dan menu</span></h3>
              <div className="ad-stack">
                <div className="ad-grid2">
                  <div className="ad-field"><label>Nama</label><input value={s.identity.name} onChange={(e) => update(["identity", "name"], e.target.value)} /></div>
                  <div className="ad-field"><label>Role / headline pendek</label><input value={s.identity.role} onChange={(e) => update(["identity", "role"], e.target.value)} /></div>
                </div>
                <div className="ad-grid2">
                  <div className="ad-field"><label>Email</label><input type="email" value={s.identity.email} onChange={(e) => update(["identity", "email"], e.target.value)} /></div>
                  <div className="ad-field"><label>URL LinkedIn</label><input value={s.identity.linkedin} onChange={(e) => update(["identity", "linkedin"], e.target.value)} /></div>
                </div>
                <div className="ad-grid2">
                  <div className="ad-field"><label>Label LinkedIn</label><input value={s.identity.linkedinLabel} onChange={(e) => update(["identity", "linkedinLabel"], e.target.value)} /></div>
                  <div className="ad-field"><label>Lokasi</label><input value={s.identity.location} onChange={(e) => update(["identity", "location"], e.target.value)} /></div>
                </div>
                <div className="ad-grid2">
                  <div className="ad-field"><label>URL GitHub</label><input value={s.identity.github || ""} onChange={(e) => update(["identity", "github"], e.target.value)} /></div>
                  <div className="ad-field"><label>Label GitHub</label><input value={s.identity.githubLabel || ""} onChange={(e) => update(["identity", "githubLabel"], e.target.value)} /></div>
                </div>
                <div className="ad-grid2">
                  <div className="ad-field"><label>Ketersediaan</label><input value={s.identity.availability} onChange={(e) => update(["identity", "availability"], e.target.value)} /></div>
                  <div className="ad-field"><label>Teks menu overlay</label><input value={s.identity.menuMeta} onChange={(e) => update(["identity", "menuMeta"], e.target.value)} /></div>
                </div>
              </div>
            </div>
          )}

          {tab === "Hero" && (
            <div className="ad-sec">
              <h3>Halaman utama</h3>
              <div className="ad-stack">
                <ListEditor label="Judul hero" hint="Satu baris per baris judul besar." items={s.hero.lines} onChange={(v) => update(["hero", "lines"], v)} placeholder="I build cloud" />
                <div className="ad-field">
                  <label>Paragraf bio</label>
                  <textarea rows={4} value={s.hero.bio} onChange={(e) => update(["hero", "bio"], e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {tab === "About" && (
            <div className="ad-sec">
              <h3>Halaman about</h3>
              <div className="ad-stack">
                <div className="ad-field"><label>Judul about</label>
                  <textarea rows={2} value={s.about.headline} onChange={(e) => update(["about", "headline"], e.target.value)} />
                </div>
                <ListEditor label="Paragraf about" textarea items={s.about.paragraphs} onChange={(v) => update(["about", "paragraphs"], v)} />
                <div className="ad-field" style={{maxWidth: 360}}>
                  <label>Baris lokasi kedua</label>
                  <input value={s.about.locationLine2} onChange={(e) => update(["about", "locationLine2"], e.target.value)} />
                </div>
                <ListEditor label="What I work on" items={s.about.outcomes} onChange={(v) => update(["about", "outcomes"], v)} />
                <ListEditor label="Selected projects" items={s.about.clients} onChange={(v) => update(["about", "clients"], v)} />
              </div>
            </div>
          )}

          {tab === "Kontak" && (
            <div className="ad-sec">
              <h3>Halaman kontak</h3>
              <div className="ad-stack">
                <div className="ad-field"><label>Intro di atas form</label>
                  <textarea rows={2} value={s.contact.intro} onChange={(e) => update(["contact", "intro"], e.target.value)} />
                </div>
                <div className="ad-field"><label>Statement bawah</label>
                  <textarea rows={2} value={s.contact.statement} onChange={(e) => update(["contact", "statement"], e.target.value)} />
                </div>
                <div className="ad-grid2">
                  <ListEditor label="Pilihan topik" items={s.contact.topics} onChange={(v) => update(["contact", "topics"], v)} />
                  <ListEditor label="Pilihan budget" items={s.contact.budgets} onChange={(v) => update(["contact", "budgets"], v)} />
                </div>
                <p className="ad-hint">Email dan LinkedIn untuk halaman kontak diambil dari tab Identitas.</p>
              </div>
            </div>
          )}

          {tab === "Footer" && (
            <div className="ad-sec">
              <h3>Footer situs</h3>
              <div className="ad-stack">
                <div className="ad-field"><label>Ajakan utama <small>baris baru = pindah baris</small></label>
                  <textarea rows={2} value={s.footer.cta} onChange={(e) => update(["footer", "cta"], e.target.value)} />
                </div>
                <div className="ad-field"><label>Catatan kecil</label>
                  <textarea rows={2} value={s.footer.note} onChange={(e) => update(["footer", "note"], e.target.value)} />
                </div>
                <div className="ad-field" style={{maxWidth: 320}}><label>Copyright</label>
                  <input value={s.footer.copyright} onChange={(e) => update(["footer", "copyright"], e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {tab === "CV & foto" && (
            <div className="ad-sec">
              <h3>CV &amp; foto portrait</h3>
              <div className="ad-stack">
                <CvSlot mediaKey={CV_KEY} apiUrl={mediaMap[CV_KEY] || ""}
                  filename={s.cv.filename} size={s.cv.size} />
                <div className="ad-grid2">
                  <div className="ad-field"><label>Format</label><input value={s.cv.format} onChange={(e) => update(["cv", "format"], e.target.value)} /></div>
                  <div className="ad-field"><label>Ukuran <small>otomatis saat upload</small></label><input value={s.cv.size} onChange={(e) => update(["cv", "size"], e.target.value)} /></div>
                </div>
                <div className="ad-grid2">
                  <div className="ad-field"><label>Bahasa</label><input value={s.cv.language} onChange={(e) => update(["cv", "language"], e.target.value)} /></div>
                  <div className="ad-field"><label>Diperbarui</label><input value={s.cv.updated} onChange={(e) => update(["cv", "updated"], e.target.value)} /></div>
                </div>
                <div className="ad-field"><label>Ringkasan di kartu CV</label>
                  <textarea rows={3} value={s.cv.summary} onChange={(e) => update(["cv", "summary"], e.target.value)} />
                </div>
                <p className="ad-hint">Mengganti file CV langsung dipakai situs tanpa menekan Simpan. Statistik ukuran dan tahun mengikuti file yang diunggah.</p>
                <div style={{maxWidth: 320, marginTop: 6}}>
                  <ImageSlot label="Foto portrait — tampil di halaman about" mediaKey={PORTRAIT_KEY}
                    fallback="/images/portrait.jpg?v=2" apiUrl={mediaMap[PORTRAIT_KEY] || ""} maxW={1400}
                    onSaved={() => router.refresh()} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="ad-savebar">
        <button type="button" className="ad-btn primary" onClick={save} disabled={busy || !dirty}>
          {busy ? "Menyimpan…" : "Simpan perubahan"}
        </button>
        <span className="spacer" />
        {err ? <p className="ad-error">{err}</p> : msg ? <p className="ad-ok">{msg}</p> : dirty ? <p className="ad-dirty">Ada perubahan belum disimpan</p> : <p className="ad-clean">Semua perubahan tersimpan</p>}
      </div>
    </>
  );
}

"use client";
// Edit an array of strings: one row per item, add / remove, optional textarea.
export default function ListEditor({label, hint, items = [], onChange, textarea = false, placeholder = ""}) {
  const set = (i, v) => onChange(items.map((x, j) => (j === i ? v : x)));
  const add = () => onChange([...items, ""]);
  const rm = (i) => onChange(items.filter((_, j) => j !== i));
  return (
    <div className="ad-field">
      <span className="ad-field-label">{label}{hint && <small style={{display: "block", fontWeight: 400, textTransform: "none", letterSpacing: 0, color: "var(--ad-faint)", fontSize: 11.5, marginTop: 2}}>{hint}</small>}</span>
      <div className="ad-stack" style={{gap: 6}}>
        {items.map((v, i) => (
          <div key={i} style={{display: "flex", gap: 6, alignItems: textarea ? "flex-start" : "center"}}>
            {textarea
              ? <textarea rows={3} value={v} placeholder={placeholder} onChange={(e) => set(i, e.target.value)} />
              : <input value={v} placeholder={placeholder} onChange={(e) => set(i, e.target.value)} />}
            <button type="button" className="ad-btn small ghost" onClick={() => rm(i)} aria-label={`Hapus item ${i + 1}`} style={{flex: "none"}}>✕</button>
          </div>
        ))}
        <button type="button" className="ad-btn small" style={{alignSelf: "flex-start"}} onClick={add}>+ Tambah</button>
      </div>
    </div>
  );
}

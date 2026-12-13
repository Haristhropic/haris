"use client";
// Edit an array of strings: one row per item, add / remove, optional textarea.
export default function ListEditor({label, hint, items = [], onChange, textarea = false, placeholder = ""}) {
  const set = (i, v) => onChange(items.map((x, j) => (j === i ? v : x)));
  const add = () => onChange([...items, ""]);
  const rm = (i) => onChange(items.filter((_, j) => j !== i));
  return (
    <div className="ad-field">
      <span className="ad-field-label">{label}</span>
      {hint && <small style={{margin: "-4px 0 8px"}}>{hint}</small>}
      <div className="ad-stack" style={{gap: 10}}>
        {items.map((v, i) => (
          <div key={i} className="ad-listrow">
            {textarea
              ? <textarea rows={3} value={v} placeholder={placeholder} onChange={(e) => set(i, e.target.value)} />
              : <input value={v} placeholder={placeholder} onChange={(e) => set(i, e.target.value)} />}
            <button type="button" className="ad-remove" onClick={() => rm(i)} aria-label={`Hapus item ${i + 1}`}>Hapus</button>
          </div>
        ))}
        <button type="button" className="ad-btn small ghost" style={{alignSelf: "flex-start"}} onClick={add}>Tambah baris</button>
      </div>
    </div>
  );
}

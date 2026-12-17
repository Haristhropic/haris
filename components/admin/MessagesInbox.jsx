"use client";
// Inbox: left list (search + unread filter), right reader with reply, read
// toggle and delete. Opening an unread message marks it read.
import {useMemo, useState} from "react";
import {useRouter} from "next/navigation";

const dt = (d) => new Intl.DateTimeFormat("id-ID", {dateStyle: "medium", timeStyle: "short"}).format(new Date(d));
const short = (d) => new Intl.DateTimeFormat("id-ID", {day: "numeric", month: "short"}).format(new Date(d));

export default function MessagesInbox({initial}) {
  const router = useRouter();
  const [messages, setMessages] = useState(initial);
  const [selected, setSelected] = useState(initial[0]?.id ?? null);
  const [q, setQ] = useState("");
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [err, setErr] = useState("");

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return messages.filter((m) => {
      if (onlyUnread && m.read) return false;
      if (!needle) return true;
      return [m.name, m.email, m.topic, m.message].join(" ").toLowerCase().includes(needle);
    });
  }, [messages, q, onlyUnread]);

  const current = messages.find((m) => String(m.id) === String(selected)) || null;
  const unread = messages.filter((m) => !m.read).length;

  const open = async (m) => {
    setSelected(m.id);
    if (!m.read) {
      setMessages((ms) => ms.map((x) => (String(x.id) === String(m.id) ? {...x, read: true} : x)));
      await fetch("/api/admin/messages", {
        method: "PATCH", headers: {"Content-Type": "application/json"},
        body: JSON.stringify({id: m.id, read: true}),
      }).catch(() => {});
      router.refresh();
    }
  };

  const toggleRead = async () => {
    if (!current) return;
    const read = !current.read;
    setMessages((ms) => ms.map((x) => (String(x.id) === String(current.id) ? {...x, read} : x)));
    await fetch("/api/admin/messages", {
      method: "PATCH", headers: {"Content-Type": "application/json"},
      body: JSON.stringify({id: current.id, read}),
    }).catch(() => {});
    router.refresh();
  };

  const remove = async () => {
    if (!current || !window.confirm(`Hapus pesan dari ${current.name}?`)) return;
    setErr("");
    const res = await fetch(`/api/admin/messages?id=${encodeURIComponent(current.id)}`, {method: "DELETE"});
    if (!res.ok) { setErr("Gagal menghapus pesan."); return; }
    const rest = messages.filter((m) => String(m.id) !== String(current.id));
    setMessages(rest);
    setSelected(rest[0]?.id ?? null);
    router.refresh();
  };

  if (messages.length === 0) {
    return (
      <div className="ad-inbox-empty">
        <div>
          <p className="ad-eyebrow">Kotak masuk</p>
          <h2>Belum ada pesan masuk</h2>
          <p>Form kontak di situs akan mengisi kotak masuk ini. Pesan baru juga muncul sebagai angka di menu samping.</p>
          <a className="ad-btn" href="/contact" target="_blank" rel="noreferrer">Buka halaman kontak ↗</a>
        </div>
      </div>
    );
  }

  return (
    <div className="ad-inbox">
      <div className="ad-inbox-list">
        <div className="ad-inbox-tools">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama, email, isi…" aria-label="Cari pesan" />
          <div className="ad-inbox-tools2">
            <button type="button" aria-pressed={onlyUnread} className={`ad-btn small${onlyUnread ? " primary" : ""}`} onClick={() => setOnlyUnread((v) => !v)}>
              Belum dibaca{unread ? ` (${unread})` : ""}
            </button>
            <span className="ad-inbox-count" aria-live="polite">{visible.length} pesan</span>
          </div>
        </div>
        <div className="ad-inbox-scroll">
          {visible.length === 0 && <p className="ad-empty ad-inbox-empty-state"><b>Kosong</b>{onlyUnread && !q.trim() ? "Tidak ada pesan belum dibaca." : "Tidak ada pesan yang cocok dengan pencarian."}</p>}
          {visible.map((m) => (
            <button key={m.id} type="button" className={`ad-msg${m.read ? " read" : ""}${String(m.id) === String(selected) ? " active" : ""}`} onClick={() => open(m)}>
              <span className="ad-msg-main">
                <span className="ad-msg-top"><b>{m.name}</b><time>{short(m.created_at)}</time></span>
                <span className="ad-msg-topic">{m.topic || "Tanpa topik"}</span>
                <span className="ad-msg-preview">{m.message}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="ad-reader">
        {!current && <p className="ad-empty"><b>Tidak ada pesan dipilih</b>Pilih pesan di daftar untuk membaca isinya.</p>}
        {current && (
          <>
            <div className="ad-reader-head">
              <h2>{current.name}</h2>
              <p className="ad-reader-meta">
                <span><b>Email</b><a href={`mailto:${current.email}`}>{current.email}</a></span>
                {current.phone && <span><b>Telepon</b>{current.phone}</span>}
                {current.topic && <span><b>Topik</b>{current.topic}</span>}
                {current.budget && <span><b>Budget</b>{current.budget}</span>}
                <span><b>Masuk</b>{dt(current.created_at)}</span>
              </p>
              <div className="ad-reader-actions">
                <a className="ad-btn primary small" href={`mailto:${current.email}?subject=${encodeURIComponent("Re: " + (current.topic || "Pesan Anda"))}`}>Balas email</a>
                <button type="button" className="ad-btn small" onClick={toggleRead}>{current.read ? "Tandai belum dibaca" : "Tandai dibaca"}</button>
                <button type="button" className="ad-btn small danger" onClick={remove}>Hapus pesan</button>
              </div>
            </div>
            <div className="ad-reader-body">{current.message}</div>
            {current.attachment_key && (
              <p className="ad-attach">
                Lampiran: <a className="ad-link" href={`/api/media/${current.attachment_key}`} target="_blank" rel="noreferrer">Buka lampiran ↗</a>
              </p>
            )}
            {err && <p className="ad-error" style={{marginTop: 12}}>{err}</p>}
          </>
        )}
      </div>
    </div>
  );
}

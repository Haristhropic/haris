import Link from "next/link";
import {redirect} from "next/navigation";
import {isAdmin} from "@/lib/admin-guard";
import {listProjects, listNotes, listMessages} from "@/lib/db";
import PageHead from "@/components/admin/PageHead";

export const dynamic = "force-dynamic";

const fmt = (d) => new Intl.DateTimeFormat("id-ID", {day: "numeric", month: "short", year: "numeric"}).format(new Date(d));

export default async function DashboardPage() {
  if (!(await isAdmin())) redirect("/admin");
  const [projects, notes, messages] = await Promise.all([listProjects(), listNotes(), listMessages()]);
  const launched = projects.filter((p) => p.status === "launched").length;
  const building = projects.length - launched;
  const unread = messages.filter((m) => !m.read).length;
  const recentMessages = messages.slice(0, 5);
  const changed = [
    ...projects.map((p) => ({type: "Project", title: p.title, href: "/admin/projects", at: p.updated_at})),
    ...notes.map((n) => ({type: "Note", title: n.title, href: "/admin/notes", at: n.updated_at})),
  ].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 6);

  return (
    <>
      <PageHead eyebrow="Ikhtisar" title="Dashboard" sub="Semua yang tampil di situs, pesan masuk, dan file — dari satu tempat.">
        <Link className="ad-btn" href="/admin/projects">+ Project</Link>
        <Link className="ad-btn" href="/admin/notes">+ Note</Link>
      </PageHead>

      <div className="ad-stats">
        <div className="ad-stat">
          <span>Projects</span>
          <strong>{projects.length}</strong>
          <small>{launched} launched · {building} building</small>
        </div>
        <div className="ad-stat">
          <span>Notes</span>
          <strong>{notes.length}</strong>
          <small>Artikel yang tayang</small>
        </div>
        <div className={`ad-stat${unread ? " attention" : ""}`}>
          <span>Pesan baru</span>
          <strong>{unread}</strong>
          <small>{messages.length} total pesan masuk</small>
        </div>
        <div className="ad-stat">
          <span>Halaman</span>
          <strong>5</strong>
          <small>Home · Work · Notes · About · Contact</small>
        </div>
      </div>

      <div className="ad-grid-2">
        <div className="ad-card">
          <div className="ad-card-head">
            <h2>Pesan masuk</h2>
            <Link className="ad-link" href="/admin/messages">Buka inbox ↗</Link>
          </div>
          {recentMessages.length === 0 && <p className="ad-empty">Belum ada pesan. Form kontak di situs akan mengisi inbox ini.</p>}
          {recentMessages.map((m) => (
            <Link key={m.id} className="ad-row" href="/admin/messages">
              <span className={`ad-dot${m.read ? " off" : ""}`} aria-label={m.read ? "Sudah dibaca" : "Belum dibaca"} />
              <span className="ad-row-main"><b>{m.name}</b><span>{m.topic || "Tanpa topik"} — {m.email}</span></span>
              <span className="ad-row-time">{fmt(m.created_at)}</span>
            </Link>
          ))}
        </div>

        <div className="ad-card">
          <div className="ad-card-head">
            <h2>Terakhir diubah</h2>
            <Link className="ad-link" href="/admin/content">Info situs ↗</Link>
          </div>
          {changed.map((c) => (
            <Link key={`${c.type}-${c.title}`} className="ad-row" href={c.href}>
              <span className="ad-badge">{c.type}</span>
              <span className="ad-row-main"><b>{c.title}</b></span>
              <span className="ad-row-time">{fmt(c.at)}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="ad-card" style={{marginTop: 16}}>
        <div className="ad-card-head"><h2>Aksi cepat</h2></div>
        <div className="ad-card-body" style={{display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 10}}>
          <Link className="ad-btn" href="/admin/content">Edit email, LinkedIn, CV</Link>
          <Link className="ad-btn" href="/admin/content">Edit teks hero &amp; about</Link>
          <Link className="ad-btn" href="/admin/messages">Balas pesan masuk</Link>
          <Link className="ad-btn" href="/admin/projects">Ganti gambar project</Link>
        </div>
      </div>
    </>
  );
}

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
      <PageHead eyebrow="Ikhtisar" title="Dashboard" sub="Isi situs, pesan masuk dan berkas — dari satu tempat.">
        <Link className="ad-btn" href="/admin/projects">Project baru</Link>
        <Link className="ad-btn" href="/admin/notes">Note baru</Link>
      </PageHead>

      <div className="ad-ledger">
        <div>
          <span>Projects</span>
          <strong>{projects.length}</strong>
          <small>{launched} launched · {building} building</small>
        </div>
        <div>
          <span>Notes</span>
          <strong>{notes.length}</strong>
          <small>Artikel tayang</small>
        </div>
        <div>
          <span>Pesan baru</span>
          <strong>{unread}</strong>
          <small>{messages.length} total pesan masuk</small>
        </div>
      </div>

      <div className="ad-cols">
        <section className="ad-col" aria-labelledby="dash-inbox">
          <div className="ad-col-head">
            <h2 id="dash-inbox">Pesan masuk</h2>
            <span>{unread ? `${unread} belum dibaca` : "semua terbaca"}</span>
            <Link className="ad-link" href="/admin/messages">Inbox ↗</Link>
          </div>
          {recentMessages.length === 0 && (
            <p className="ad-empty"><b>Kosong</b>Belum ada pesan. Form kontak di situs akan mengisi daftar ini.</p>
          )}
          {recentMessages.map((m) => (
            <Link key={m.id} className="ad-row" href="/admin/messages">
              <span className={`ad-dot${m.read ? " off" : ""}`} aria-label={m.read ? "Sudah dibaca" : "Belum dibaca"} />
              <span className="ad-row-main"><b>{m.name}</b><span>{m.topic || "Tanpa topik"} — {m.email}</span></span>
              <span className="ad-row-time">{fmt(m.created_at)}</span>
            </Link>
          ))}
        </section>

        <section className="ad-col" aria-labelledby="dash-changed">
          <div className="ad-col-head">
            <h2 id="dash-changed">Terakhir diubah</h2>
            <Link className="ad-link" href="/admin/content">Situs ↗</Link>
          </div>
          {changed.map((c) => (
            <Link key={`${c.type}-${c.title}`} className="ad-row" href={c.href}>
              <span className="ad-kind">{c.type}</span>
              <span className="ad-row-main"><b>{c.title}</b></span>
              <span className="ad-row-time">{fmt(c.at)}</span>
            </Link>
          ))}
        </section>
      </div>
    </>
  );
}

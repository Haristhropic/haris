import Link from "next/link";
import {redirect} from "next/navigation";
import {isAdmin} from "@/lib/server/auth";
import {listProjects, listNotes, listMessages} from "@/lib/server/db";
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
    ...notes.map((n) => ({type: "Sertifikat", title: n.title, href: "/admin/notes", at: n.updated_at})),
  ].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 6);

  return (
    <>
      <PageHead eyebrow="Ikhtisar" title="Dashboard" sub="Isi situs, pesan masuk dan berkas — dari satu tempat." />

      <div className="ad-ledger">
        <Link className="ad-stat" href="/admin/projects">
          <span>Projects</span>
          <strong>{projects.length}</strong>
          <small>{launched} launched · {building} building</small>
        </Link>
        <Link className="ad-stat" href="/admin/notes">
          <span>Certificates</span>
          <strong>{notes.length}</strong>
          <small>{notes.length} total sertifikat</small>
        </Link>
        <Link className="ad-stat" href="/admin/messages">
          <span>Pesan belum dibaca</span>
          <strong>{unread}</strong>
          <small>{messages.length} total pesan masuk</small>
        </Link>
      </div>

      <div className="ad-cols">
        <section className="ad-col" aria-labelledby="dash-inbox">
          <div className="ad-col-head">
            <h2 id="dash-inbox">Pesan masuk</h2>
            <span>{unread ? `${unread} belum dibaca` : "semua terbaca"}</span>
            <Link className="ad-link" href="/admin/messages">Lihat semua ↗</Link>
          </div>
          {recentMessages.length === 0 && (
            <p className="ad-empty"><b>Kosong</b>Belum ada pesan. Form kontak di situs akan mengisi daftar ini.</p>
          )}
          {recentMessages.map((m) => (
            <Link key={m.id} className="ad-row" href="/admin/messages">
              <span className="ad-row-main"><b>{m.name}</b><span>{m.topic || "Tanpa topik"} — {m.email}</span></span>
              <span className="ad-row-time">{fmt(m.created_at)}</span>
            </Link>
          ))}
        </section>

        <section className="ad-col" aria-labelledby="dash-changed">
          <div className="ad-col-head">
            <h2 id="dash-changed">Terakhir diubah</h2>
            <Link className="ad-link" href="/admin/content">Pengaturan situs ↗</Link>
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

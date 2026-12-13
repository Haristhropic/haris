"use client";
// Admin shell: fixed sidebar, page breadcrumb and account actions. Completely
// separate from the public site's header/footer.
import Link from "next/link";
import {usePathname, useRouter} from "next/navigation";

const Icon = {
  dash: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/></svg>,
  inbox: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 9h3l1 2h4l1-2h3"/><path d="M3.5 3h9l1.5 6v3.5a.5.5 0 0 1-.5.5H2.5a.5.5 0 0 1-.5-.5V9z"/></svg>,
  work: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="2" y="4" width="12" height="9" rx="1.5"/><path d="M6 4V2.5h4V4"/></svg>,
  note: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M4 2h5l3 3v9H4z"/><path d="M9 2v3h3M6 8h4M6 11h4"/></svg>,
  page: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M3 3h10M3 8h10M3 13h6"/><circle cx="12.5" cy="13" r="1.5"/></svg>,
};

const GROUPS = [
  {label: "Ikhtisar", items: [["/admin/dashboard", "Dashboard", Icon.dash], ["/admin/messages", "Pesan", Icon.inbox]]},
  {label: "Konten", items: [["/admin/projects", "Projects", Icon.work], ["/admin/notes", "Notes", Icon.note], ["/admin/content", "Halaman & info", Icon.page]]},
];

export default function AdminShell({children, unread = 0}) {
  const pathname = usePathname();
  const router = useRouter();
  const active = GROUPS.flatMap((g) => g.items).find(([href]) => pathname.startsWith(href));
  const logout = async () => {
    await fetch("/api/admin/logout", {method: "POST"});
    router.push("/admin");
    router.refresh();
  };
  return (
    <div className="ad-shell">
      <aside className="ad-side">
        <Link className="ad-brand" href="/admin/dashboard">
          <span className="ad-brand-mark">RH</span>
          <div><b>Superadmin</b><small>rahmadharis.site</small></div>
        </Link>
        <nav className="ad-nav" aria-label="Admin">
          {GROUPS.map((group) => (
            <div key={group.label} style={{display: "contents"}}>
              <p className="ad-nav-label">{group.label}</p>
              {group.items.map(([href, label, icon]) => (
                <Link key={href} href={href} className={pathname.startsWith(href) ? "active" : undefined}>
                  {icon}{label}
                  {href === "/admin/messages" && unread > 0 && <span className="ad-count">{unread}</span>}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="ad-side-foot">
          <a href="/" target="_blank" rel="noreferrer">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M6 3H3v10h10v-3"/><path d="M9 3h4v4M13 3 7 9"/></svg>
            <span>Lihat situs</span>
          </a>
          <button type="button" onClick={logout}>
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M6 2H3v12h3M10 11l3-3-3-3M13 8H6"/></svg>
            <span>Keluar</span>
          </button>
        </div>
      </aside>
      <div className="ad-body">
        <header className="ad-topbar">
          <p className="ad-crumb">Admin <span aria-hidden="true">/</span> <b>{active?.[1] || "Dashboard"}</b></p>
          <a className="ad-live" href="/" target="_blank" rel="noreferrer"><i />Situs live</a>
        </header>
        <div className="ad-main">{children}</div>
      </div>
    </div>
  );
}

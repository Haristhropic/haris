"use client";
// Admin shell: sidebar, breadcrumb, account actions. Completely separate from
// the public site chrome.
import Link from "next/link";
import {usePathname, useRouter} from "next/navigation";

const Icon = {
  dash: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="2" y="2" width="5" height="5"/><rect x="9" y="2" width="5" height="5"/><rect x="2" y="9" width="5" height="5"/><rect x="9" y="9" width="5" height="5"/></svg>,
  inbox: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 9h3l1 2h4l1-2h3"/><path d="M3.5 3h9l1.5 6v3.5a.5.5 0 0 1-.5.5H2.5a.5.5 0 0 1-.5-.5V9z"/></svg>,
  work: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="2" y="4" width="12" height="9"/><path d="M6 4V2.5h4V4"/></svg>,
  cert: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><circle cx="8" cy="6.5" r="3.5"/><path d="M5.8 9.3 4.5 14l3.5-2 3.5 2-1.3-4.7"/></svg>,
  site: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M3 3h10M3 8h10M3 13h6"/><circle cx="12.5" cy="13" r="1.5"/></svg>,
};

const NAV = [
  ["/admin/dashboard", "Dashboard", Icon.dash],
  ["/admin/messages", "Pesan", Icon.inbox],
  ["/admin/projects", "Projects", Icon.work],
  ["/admin/notes", "Certificates", Icon.cert],
  ["/admin/content", "Situs", Icon.site],
];

export default function AdminShell({children, unread = 0}) {
  const pathname = usePathname();
  const router = useRouter();
  const current = NAV.find(([href]) => pathname.startsWith(href));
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
          <div><b>Rahmad Haris</b><small>Superadmin</small></div>
        </Link>
        <nav className="ad-nav" aria-label="Admin">
          {NAV.map(([href, label, icon]) => (
            <Link key={href} href={href} aria-current={pathname.startsWith(href) ? "page" : undefined} className={pathname.startsWith(href) ? "active" : undefined}>
              {icon}{label}
              {href === "/admin/messages" && unread > 0 && <span className="ad-count">{unread}</span>}
            </Link>
          ))}
        </nav>
        <div className="ad-side-foot">
          <button type="button" onClick={logout}>Keluar</button>
        </div>
      </aside>
      <div className="ad-body">
        <header className="ad-topbar">
          <p className="ad-crumb">Admin <span aria-hidden="true">/</span> <b>{current?.[1] || "Dashboard"}</b></p>
          <a className="ad-live" href="/" target="_blank" rel="noreferrer">Situs live ↗</a>
        </header>
        <div className="ad-main">{children}</div>
      </div>
    </div>
  );
}

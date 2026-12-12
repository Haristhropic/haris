"use client";
// Header + fullscreen menu. The menu is a native <dialog> (Modern Web Guidance: modal dialog
// gives inert page, focus containment, Esc handling and focus return for free — no manual trap).
import {useRef} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {NAV} from "@/lib/data";

export default function Header() {
  const dialogRef = useRef(null);
  const pathname = usePathname();
  const isActive = (u) => pathname === u || (u !== "/" && pathname.startsWith(u));
  const openMenu = () => dialogRef.current?.showModal?.();
  const closeMenu = () => dialogRef.current?.close?.();
  return (
    <>
      <header className="site-head">
        <Link className="logo" href="/" aria-label="Rahmad Haris — home">R<i>H</i></Link>
        <nav className="main-nav" aria-label="Primary">
          {NAV.map(([t, u]) => (
            <Link key={u} href={u} className={isActive(u) ? "active" : undefined} aria-current={isActive(u) ? "page" : undefined}>{t}</Link>
          ))}
        </nav>
        <div className="head-meta">
          <button type="button" className="burger" onClick={openMenu} aria-label="Open menu"><span /><span /></button>
        </div>
      </header>
      <dialog ref={dialogRef} className="menu-dialog" aria-labelledby="menu-title" {...{"closedby": "any"}}>
        <h2 id="menu-title" className="sr-only">Menu</h2>
        <form method="dialog"><button className="ov-close" aria-label="Close menu">✕</button></form>
        <nav>
          {NAV.map(([t, u], i) => (
            <Link key={u} className="ov-link" href={u} onClick={closeMenu}>{t}<sup>0{i + 1}</sup></Link>
          ))}
        </nav>
        <p className="ov-meta meta-s">Sidoarjo, Indonesia — Available worldwide</p>
      </dialog>
    </>
  );
}

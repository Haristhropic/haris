"use client";
// Header + fullscreen menu. The menu is a native <dialog> (Modern Web Guidance: modal dialog
// gives inert page, focus containment, Esc handling and focus return for free — no manual trap).
// Navbar coloring mirrors the reference: transparent at the top, frosted once
// scrolled, and the theme flips to dark when the section passing under the
// bar's top-center point is marked data-section-theme="dark".
import {useEffect, useLayoutEffect, useRef, useState} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {NAV} from "@/lib/vocabulary";
import {LogoR, LogoH} from "./Logo";

export default function Header({menuMeta = "Sidoarjo, Indonesia — Available worldwide"}) {
  const dialogRef = useRef(null);
  const dotRef = useRef(null);
  const linkRefs = useRef([]);
  const pathname = usePathname();
  const isActive = (u) => pathname === u || (u !== "/" && pathname.startsWith(u));
  // Shrink on scroll down, expand back on scroll up (like the original).
  const [compact, setCompact] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 10);
      if (y > lastY + 4 && y > 80) setCompact(true);
      else if (y < lastY - 4 || y <= 80) setCompact(false);
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, {passive: true});
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // Theme sampling at the point just under the bar (top-center), rAF-throttled.
  const [theme, setTheme] = useState("light");
  useEffect(() => {
    let raf = 0;
    const sample = () => {
      raf = 0;
      const el = document.elementsFromPoint(Math.round(window.innerWidth / 2), 28)
        .find((e) => !e.closest(".site-head"));
      setTheme(el?.closest("[data-section-theme]")?.dataset.sectionTheme === "dark" ? "dark" : "light");
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(sample); };
    schedule();
    window.addEventListener("scroll", schedule, {passive: true});
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);
  // Sliding active dot under the current nav link.
  useLayoutEffect(() => {
    const place = () => {
      const dot = dotRef.current;
      if (!dot) return;
      const i = NAV.findIndex(([, u]) => isActive(u));
      const link = i >= 0 ? linkRefs.current[i] : null;
      if (!link) { dot.style.opacity = "0"; return; }
      dot.style.left = `${link.offsetLeft + link.offsetWidth / 2}px`;
      dot.style.opacity = "1";
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  const openMenu = () => dialogRef.current?.showModal?.();
  const closeMenu = () => dialogRef.current?.close?.();
  return (
    <>
      <header className={`site-head${compact ? " compact" : ""}${scrolled ? " scrolled" : ""}`} data-theme={theme}>
        <Link href="/" className="brand" aria-label="Rahmad Haris — Home"><span className="brand-word"><LogoR /><span className="brand-part"><span>ahmad</span></span></span><span className="brand-word"><LogoH /><span className="brand-part brand-part-2"><span>aris</span></span></span></Link>
        <nav className="main-nav" aria-label="Primary">
          {NAV.map(([t, u], i) => (
            <Link key={u} href={u} ref={(el) => { linkRefs.current[i] = el; }} className={isActive(u) ? "active" : undefined} aria-current={isActive(u) ? "page" : undefined}>{t}</Link>
          ))}
          <i ref={dotRef} className="nav-dot" aria-hidden="true" />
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
        <p className="ov-meta meta-s">{menuMeta}</p>
      </dialog>
    </>
  );
}

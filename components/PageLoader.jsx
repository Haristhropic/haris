"use client";
// Splash loader: only the pixel figure from components/ui/loading-animation
// centred on a plain paper field, fading out when it completes.
// First load ~1.6s + fade; the 700ms replay runs only for navbar navigations
// (all other route changes — work rows, flights, footer, back/forward — skip it).
// Skipped entirely for prefers-reduced-motion; scroll locked while visible.
import {useEffect, useLayoutEffect, useRef, useState} from "react";
import {usePathname} from "next/navigation";
import {useReducedMotion} from "framer-motion";
import {LoadingAnimation} from "@/components/ui/loading-animation";
import {flightPending} from "@/lib/flight";
import {setAppLoaded} from "@/lib/loaded";

export default function PageLoader() {
  const reduce = useReducedMotion();
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const [navRun, setNavRun] = useState(false);
  const prevPath = useRef(pathname);
  const navClick = useRef(false);

  // Remember whether the latest click came from the navbar (desktop header
  // or the mobile menu dialog); only those navigations replay the loader.
  useEffect(() => {
    const onClick = (e) => {
      const t = e.target;
      navClick.current = t instanceof Element && !!t.closest(".site-head a, .menu-dialog a");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // A manual refresh never shows the loader: hide it before first paint and
  // open the entrance gate right away. Same for reduced-motion users.
  useLayoutEffect(() => {
    if (reduce || performance.getEntriesByType("navigation")[0]?.type === "reload") {
      setVisible(false);
      setAppLoaded(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!visible) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [visible]);

  // Layout effect on purpose: this runs before the destination page's passive
  // entrance effects, so the app-ready gate is settled before they subscribe.
  useLayoutEffect(() => {
    const prev = prevPath.current;
    if (pathname === prev) return;
    prevPath.current = pathname;
    if (reduce) return;
    const fromNav = navClick.current;
    navClick.current = false;
    if (!fromNav) { setAppLoaded(true); return; }
    // Detail -> detail hops (e.g. the next-project band) use the smooth
    // page template transition instead of the loader overlay.
    const isDetail = (p) => /^\/work\/[^/]+\/?$/.test(p);
    if (isDetail(prev) && isDetail(pathname)) { setAppLoaded(true); return; }
    // A pending shared-element flight owns this navigation: the loader must
    // not cover the destination page while the clone is flying onto it.
    const seg = pathname.replace(/\/+$/, "").split("/").pop();
    if (flightPending()?.slug === seg) { setAppLoaded(true); return; }
    setAppLoaded(false);
    setNavRun(true);
    setVisible(true);
  }, [pathname, reduce]);

  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => { setVisible(false); setLeaving(false); setNavRun(false); setAppLoaded(true); }, 500);
    return () => clearTimeout(t);
  }, [leaving]);

  if (reduce || !visible) return null;

  return (
    <div className={`page-loader${leaving ? " done" : ""}`} role="status" aria-label="Loading">
      <LoadingAnimation
        key={navRun ? `nav-${pathname}` : "initial"}
        duration={navRun ? 700 : 1600}
        color="#171717"
        onComplete={() => setLeaving(true)}
      />
    </div>
  );
}

"use client";
// Lenis (lenis/react) driven by the GSAP ticker — same integration the original site uses:
// ReactLenis{autoRaf:false, duration:1.1, lerp:0.1, smoothWheel:true, touchMultiplier:1.5}
// + gsap.ticker.add((t)=>lenis.raf(t*1000)) + gsap.ticker.lagSmoothing(0) + ScrollTrigger.update on scroll.
// The ticker is attached from useLenis()'s returned instance (not a ref read on mount —
// refs are still null then, which would leave Lenis hijacking the wheel with no raf loop).
// Also reproduces the original's manual scroll restoration: positions are saved per-route
// and restored immediately on back/forward navigation only.
import {useEffect, useRef} from "react";
import {usePathname} from "next/navigation";
import {ReactLenis, useLenis} from "lenis/react";
import gsap from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";

const positions = new Map();
let restoreOnPop = false;

function LenisSync() {
  const lenis = useLenis(() => ScrollTrigger.update());
  const pathname = usePathname();
  const firstRender = useRef(true);

  useEffect(() => {
    if (!lenis) return;
    gsap.registerPlugin(ScrollTrigger);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(raf);
  }, [lenis]);

  useEffect(() => {
    const onScroll = () => positions.set(pathname, window.scrollY);
    window.addEventListener("scroll", onScroll, {passive: true});
    const onPop = () => { restoreOnPop = true; };
    window.addEventListener("popstate", onPop);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("popstate", onPop); };
  }, [pathname]);

  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    const y = restoreOnPop ? (positions.get(pathname) || 0) : 0;
    restoreOnPop = false;
    if (lenis) lenis.scrollTo(y, {immediate: true, force: true});
    else window.scrollTo(0, y);
    ScrollTrigger.refresh();
  }, [pathname, lenis]);

  return null;
}

export default function SmoothScroll({children}) {
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Intro lock: body scroll is held while the intro plays, then released (as on the original).
  useEffect(() => {
    if (reduced) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => { document.body.style.overflow = prevOverflow; }, 900);
    return () => { clearTimeout(t); document.body.style.overflow = prevOverflow; };
  }, [reduced]);

  if (reduced) return <>{children}</>;
  return (
    <ReactLenis root options={{autoRaf: false, duration: 1.1, lerp: 0.1, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.5}}>
      <LenisSync />
      {children}
    </ReactLenis>
  );
}

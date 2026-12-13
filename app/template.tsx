"use client";
// Smooth page-to-page transition: the App Router remounts this template on
// every navigation, so the GSAP enter animation replays per route change.
// The enter waits for the loader to finish (lib/loaded gate) so the first
// animation only plays after loading completes.
// (Skipped entirely for prefers-reduced-motion users.)
import {useEffect, useRef} from "react";
import {usePathname} from "next/navigation";
import gsap from "gsap";
import {useReducedMotion} from "framer-motion";
import {appLoaded, onAppLoaded} from "@/lib/loaded";
import {flightPending} from "@/lib/flight";

export default function Template({children}: {children: React.ReactNode}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const pathname = usePathname();

  useEffect(() => {
    if (reduce || !ref.current) return;
    // A shared-element flight owns this entrance: keep the page static so the
    // flight target rect doesn't move underneath the flying clone.
    const seg = pathname.replace(/\/+$/, "").split("/").pop();
    if (flightPending()?.slug === seg) return;
    const el = ref.current;
    gsap.set(el, {opacity: 0, y: 14});
    let tween: gsap.core.Tween | undefined;
    const play = () => {
      tween = gsap.to(el, {opacity: 1, y: 0, duration: 0.5, ease: "power3.out", clearProps: "transform"});
    };
    const unsub = appLoaded() ? (() => { play(); return () => {}; })() : onAppLoaded(play);
    return () => { unsub(); tween?.kill(); };
  }, [reduce, pathname]);

  return <div key={pathname} ref={ref}>{children}</div>;
}

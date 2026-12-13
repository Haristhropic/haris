"use client";
// Work-detail intro column, mirroring the reference: children start hidden
// (.case-intro.pending in globals.css), are held 950ms, then stagger in via
// CSS transition delays. The hold starts once the loader gate opens
// (lib/loaded), so a refresh plays: brief hold -> staggered rise.
import {useEffect, useState} from "react";
import {appLoaded, onAppLoaded} from "@/lib/loaded";

export default function CaseIntro({children}) {
  const [pending, setPending] = useState(true);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setPending(false); return; }
    let t;
    const start = () => { t = setTimeout(() => setPending(false), 950); };
    const unsub = appLoaded() ? (start(), () => {}) : onAppLoaded(start);
    return () => { unsub(); if (t) clearTimeout(t); };
  }, []);
  return <div className={`case-intro${pending ? " pending" : ""}`}>{children}</div>;
}

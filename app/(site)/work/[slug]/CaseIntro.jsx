"use client";
// Work-detail intro column, mirroring the reference: children start hidden
// (.case-intro.pending in globals.css), are held 950ms, then stagger in via
// CSS transition delays.
import {useEffect, useState} from "react";

export default function CaseIntro({children}) {
  const [pending, setPending] = useState(true);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setPending(false); return; }
    const t = setTimeout(() => setPending(false), 950);
    return () => clearTimeout(t);
  }, []);
  return <div className={`case-intro${pending ? " pending" : ""}`}>{children}</div>;
}

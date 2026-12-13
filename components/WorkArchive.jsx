"use client";
// Work archive: category filters + mouse-following floating preview on row hover.
// Mirrors the original: a fixed 303x189 preview that lerps after the cursor
// while a row is hovered/focused, with an arrow that fades in at the row's end.
// Previews crossfade (all panels mounted, opacity-toggled) so moving from row
// to row never cuts out — the old panel fades while the new one fades in.
// Data comes from the server page (Neon DB via lib/content.js).
import {useEffect, useRef, useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {captureFlight} from "@/lib/flight";

const FILTERS = [["all", "All"], ["websites", "Websites"], ["stores", "Stores"], ["platforms", "Platforms"], ["personal", "Personal sites"], ["apps", "Apps"]];

function Row({w, i, building, onEnter, onCapture}) {
  const {slug, title, desc, role, year, industry} = w;
  return (
    <li style={{animationDelay: `${Math.min(i, 12) * 35}ms`}}>
      <Link className="idx-row" href={`/work/${slug}`} aria-label={`${title} — ${industry}, ${year}`}
        onMouseEnter={(e) => onEnter(w, e)} onFocus={(e) => onEnter(w, e)}
        onClick={() => onCapture?.(slug)}>
        <span className="num">{String(i + 1).padStart(2, "0")}</span>
        <span className="idx-mid"><span className="idx-title">{title}</span><span className="idx-desc">{desc}</span></span>
        <span className="meta-t idx-cat">{building ? "In development · " : ""}{role}</span>
        <span className="num idx-year">{building ? "" : year}</span>
        <svg className="idx-arrow" viewBox="0 0 120 112" width="20" height="19" aria-hidden="true"><path d="M20 16 H100 V96 M20 96 L100 16" fill="none" stroke="currentColor" strokeWidth="4" /></svg>
      </Link>
    </li>
  );
}

const imgFallback = (seed, w, h) => (e) => {
  const el = e.currentTarget;
  if (el.dataset.fb) return;
  el.dataset.fb = "1";
  el.src = `https://picsum.photos/seed/${seed}/${w}/${h}`;
};

export default function WorkArchive({projects}) {
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const [active, setActive] = useState(null);
  const floatRef = useRef(null);
  const activeRef = useRef(false);
  const pos = useRef({x: 0, y: 0, cx: -400, cy: -400, raf: 0});
  const reduce = useRef(false);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(pos.current.raf);
  }, []);

  const applyFloat = () => {
    const p = pos.current;
    const W = 303, H = 189;
    const x = Math.min(Math.max(p.cx - 61, 12), innerWidth - W - 12);
    const y = Math.min(Math.max(p.cy - 24, 76), innerHeight - H - 12);
    if (floatRef.current) floatRef.current.style.transform = `translate3d(${x}px,${y}px,0)`;
  };
  const tick = () => {
    const p = pos.current;
    const k = reduce.current ? 1 : 0.5;
    p.cx += (p.x - p.cx) * k;
    p.cy += (p.y - p.cy) * k;
    applyFloat();
    if (Math.abs(p.x - p.cx) > 0.4 || Math.abs(p.y - p.cy) > 0.4 || activeRef.current) p.raf = requestAnimationFrame(tick);
    else p.raf = 0;
  };
  const track = (x, y) => {
    const p = pos.current;
    p.x = x; p.y = y;
    if (p.cx === -400) { p.cx = x; p.cy = y; }
    if (!p.raf) p.raf = requestAnimationFrame(tick);
  };
  const onEnter = (w, e) => {
    activeRef.current = true;
    setActive(w);
    router.prefetch(`/work/${w.slug}`);
    if (typeof e.clientX === "number" && (e.clientX || e.clientY)) track(e.clientX, e.clientY);
    else { const r = e.currentTarget.getBoundingClientRect(); track(r.left + r.width * 0.72, r.top + r.height / 2); }
  };
  const onLeave = () => { activeRef.current = false; setActive(null); };
  // Flight capture (mirrors the reference): clicking a row captures the
  // hover/focus preview that is currently following the cursor, not the row.
  // Touch taps skip the flight entirely, as there is no hover preview.
  const onCapture = (slug) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    // Capture the preview exactly as it is rendered under the cursor (no snap:
    // teleporting the preview to the pointer reads as a sudden jump). The
    // inner is located by project order, not by the .on class, so a very fast
    // hover->click still captures even before the active state commits.
    applyFloat();
    const idx = projects.findIndex((w) => w.slug === slug);
    const inner = idx >= 0 ? floatRef.current?.children[idx] : null;
    if (inner) captureFlight(slug, floatRef.current, inner);
  };
  const matches = (w) => filter === "all" || w.cat === filter;
  const launchedAll = projects.filter((w) => !w.building);
  const buildingAll = projects.filter((w) => w.building);
  const launched = launchedAll.filter(matches);
  const building = buildingAll.filter(matches);
  const count = (f) => f === "all" ? projects.length : projects.filter((w) => w.cat === f).length;

  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects by category">
        {FILTERS.map(([id, label]) => (
          <button key={id} type="button" className={`filter-btn${filter === id ? " active" : ""}`}
            aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {label}<sup>{count(id)}</sup>
          </button>
        ))}
      </div>
      <div
        onMouseMove={(e) => track(e.clientX, e.clientY)}
        onMouseLeave={onLeave}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) onLeave(); }}
      >
        {launched.length > 0 && (
          <section><h2 className="sec-label">Launched</h2>
            <ul className="idx" key={`l-${filter}`}>
              {launched.map((w) => <Row key={w.slug} w={w} i={launchedAll.indexOf(w)} building={false} onEnter={onEnter} onCapture={onCapture} />)}
            </ul></section>
        )}
        {building.length > 0 && (
          <section><h2 className="sec-label">Currently building</h2>
            <ul className="idx" key={`b-${filter}`}>
              {building.map((w) => <Row key={w.slug} w={w} i={buildingAll.indexOf(w)} building onEnter={onEnter} onCapture={onCapture} />)}
            </ul></section>
        )}
      </div>
      <div ref={floatRef} className={`work-float${active ? " on" : ""}`} aria-hidden="true">
        {projects.map((w) => (
          <div key={w.slug} className={`work-float-inner ph${active?.slug === w.slug ? " on" : ""}`} style={{"--acc": w.accent}}><img src={w.shots[0]} alt="" onError={imgFallback(`${w.slug}-1`, 303, 189)} /></div>
        ))}
      </div>
    </>
  );
}

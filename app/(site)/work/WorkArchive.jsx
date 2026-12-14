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
import {captureFlightFromHost} from "@/lib/client/flight";
import SmartImg from "@/components/site/SmartImg";
import {CATEGORIES, CATEGORY_LABELS_PUBLIC} from "@/lib/vocabulary";

const FILTERS = [["all", "All"], ...CATEGORIES.map((c) => [c, CATEGORY_LABELS_PUBLIC[c]])];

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

export default function WorkArchive({projects}) {
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const [active, setActive] = useState(null);
  const floatRef = useRef(null);
  const pos = useRef({x: 0, y: 0, cx: -400, cy: -400, raf: 0});
  const reduce = useRef(false);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(pos.current.raf);
  }, []);

  // Reference-exact placement: +36 right of the (smoothed) cursor, vertically
  // centered on it, clamped 20px from the right edge and 16px from top/bottom.
  const applyFloat = () => {
    const p = pos.current;
    const W = 307, H = 192;
    const x = Math.min(p.cx + 36, innerWidth - W - 20);
    const y = Math.max(16, Math.min(p.cy - H / 2, innerHeight - H - 16));
    if (floatRef.current) floatRef.current.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
  };
  const tick = (now) => {
    const p = pos.current;
    // Reference mouse smoothing (Wn in their bundle): factor 1 - 0.82^(dt/16.667),
    // dt capped at 64ms — frame-rate independent, ~84ms time constant.
    const dtMs = p.lastT ? Math.min(64, now - p.lastT) : 16.667;
    p.lastT = now;
    const k = reduce.current ? 1 : 1 - Math.pow(0.82, dtMs / 16.667);
    p.cx += (p.x - p.cx) * k;
    p.cy += (p.y - p.cy) * k;
    applyFloat();
    if (Math.abs(p.x - p.cx) > 0.4 || Math.abs(p.y - p.cy) > 0.4) p.raf = requestAnimationFrame(tick);
    else { p.raf = 0; p.lastT = 0; }
  };
  const track = (x, y) => {
    const p = pos.current;
    if (reduce.current && p.placed) return;
    p.x = x; p.y = y;
    if (p.cx === -400) { p.cx = x; p.cy = y; }
    p.placed = true;
    if (!p.raf) p.raf = requestAnimationFrame(tick);
  };
  const onEnter = (w, e) => {
    setActive(w);
    router.prefetch(`/work/${w.slug}`);
    if (typeof e.clientX === "number" && (e.clientX || e.clientY)) track(e.clientX, e.clientY);
    else { const r = e.currentTarget.getBoundingClientRect(); track(r.left + r.width * 0.72, r.top + r.height / 2); }
  };
  const onLeave = () => { pos.current.placed = false; pos.current.lastT = 0; setActive(null); };
  // Flight capture (mirrors the reference): clicking a row captures the
  // hover/focus preview that is currently following the cursor, not the row.
  // Touch taps skip the flight entirely, as there is no hover preview.
  const onCapture = (slug) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    // Capture the preview rect exactly as rendered (the reference captures
    // the float element's rect at click the same way — no snap, so the
    // clone is born pixel-identical to the hover image under the cursor).
    // The inner is located by its data-flight-item slug, so a very fast
    // hover->click still captures even before the active state commits.
    captureFlightFromHost(slug, floatRef.current);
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
        {active && (
          <div key={active.slug} data-flight-item={active.slug} className="work-float-inner ph" style={{"--acc": active.accent}}><SmartImg src={active.shots[0]} seed={`${active.slug}-1`} w={307} h={192} /></div>
        )}
      </div>
    </>
  );
}

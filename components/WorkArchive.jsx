"use client";
// Work archive: category filters + mouse-following floating preview on row hover.
// Mirrors the original: a fixed 303x189 preview that lerps after the cursor
// while a row is hovered/focused, with an arrow that fades in at the row's end.
// Previews crossfade (all panels mounted, opacity-toggled) so moving from row
// to row never cuts out — the old panel fades while the new one fades in.
import {useEffect, useRef, useState} from "react";
import Link from "next/link";
import {LAUNCHED, BUILDING} from "@/lib/data";

const CATS = {
  "108-in-se": "websites", "shchekavytsia": "websites", "ater-architects": "websites", "ymage-works": "websites",
  "barre-muse": "websites", "materials-in": "websites", "appen": "websites", "1class": "websites",
  "divenco": "stores", "caustica": "stores", "sofa-store": "stores", "777-pets": "stores", "pogo": "stores",
  "strum": "stores", "aqyar-ceramics": "stores", "purblack": "stores", "coated-silver": "stores",
  "varta-project": "platforms", "entrevue": "platforms", "the-esports-ads": "platforms", "archviz-world": "platforms",
  "hata": "platforms", "gidni-club": "platforms", "pray-for-me": "platforms", "indigo": "platforms",
  "sn-media": "platforms", "nota-club": "platforms",
  "hiklima": "personal", "omar-harfouch": "personal", "walid-arfush": "personal", "mariana-shafro": "personal",
  "kulieva-emilia": "personal", "oleg-semak": "personal",
  "entrevue-app": "apps", "closer-connection": "apps",
};
const FILTERS = [["all", "All"], ["websites", "Websites"], ["stores", "Stores"], ["platforms", "Platforms"], ["personal", "Personal sites"], ["apps", "Apps"]];
const ALL = [...LAUNCHED, ...BUILDING];

function Row({w, i, building, onEnter}) {
  const [slug, title, desc, role, year, industry] = w;
  return (
    <li>
      <Link className="idx-row" href={`/work/${slug}`} aria-label={`${title} — ${industry}, ${year}`}
        onMouseEnter={(e) => onEnter(w, e)} onFocus={(e) => onEnter(w, e)}>
        <span className="num">{String(i + 1).padStart(2, "0")}</span>
        <span className="idx-mid"><span className="idx-title">{title}</span><span className="idx-desc">{desc}</span></span>
        <span className="meta-t idx-cat">{building ? "In development · " : ""}{role}</span>
        <span className="num idx-year">{building ? "" : year}</span>
        <svg className="idx-arrow" viewBox="0 0 120 112" width="20" height="19" aria-hidden="true"><path d="M20 16 H100 V96 M20 96 L100 16" fill="none" stroke="currentColor" strokeWidth="4" /></svg>
      </Link>
    </li>
  );
}

export default function WorkArchive() {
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

  const tick = () => {
    const p = pos.current;
    const k = reduce.current ? 1 : 0.14;
    p.cx += (p.x - p.cx) * k;
    p.cy += (p.y - p.cy) * k;
    const W = 303, H = 189;
    const x = Math.min(Math.max(p.cx - W / 2, 12), innerWidth - W - 12);
    const y = Math.min(Math.max(p.cy - H - 24, 76), innerHeight - H - 12);
    if (floatRef.current) floatRef.current.style.transform = `translate3d(${x}px,${y}px,0)`;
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
    if (typeof e.clientX === "number" && (e.clientX || e.clientY)) track(e.clientX, e.clientY);
    else { const r = e.currentTarget.getBoundingClientRect(); track(r.left + r.width * 0.72, r.top + r.height / 2); }
  };
  const onLeave = () => { activeRef.current = false; setActive(null); };
  const matches = (w) => filter === "all" || CATS[w[0]] === filter;
  const launched = LAUNCHED.filter(matches);
  const building = BUILDING.filter(matches);
  const count = (f) => f === "all" ? ALL.length : ALL.filter((w) => CATS[w[0]] === f).length;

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
              {launched.map((w) => <Row key={w[0]} w={w} i={LAUNCHED.indexOf(w)} building={false} onEnter={onEnter} />)}
            </ul></section>
        )}
        {building.length > 0 && (
          <section><h2 className="sec-label">Currently building</h2>
            <ul className="idx" key={`b-${filter}`}>
              {building.map((w, i) => <Row key={w[0]} w={w} i={i} building onEnter={onEnter} />)}
            </ul></section>
        )}
      </div>
      <div ref={floatRef} className={`work-float${active ? " on" : ""}`} aria-hidden="true">
        {ALL.map((w) => (
          <div key={w[0]} className={`work-float-inner ph${active?.[0] === w[0] ? " on" : ""}`} style={{"--acc": w[6]}} />
        ))}
      </div>
    </>
  );
}

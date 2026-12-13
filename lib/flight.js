// Shared-element flight for the next-project band, mirroring the reference
// site's bundle logic: at click, capture the cover's rect/radius/background;
// on the destination page a fixed clone (rendered by FlightClone) animates
// from that rect to the hero shot's rect (0.9s power3.inOut) while the real
// hero stays hidden, then the clone unmounts and the hero is revealed.
import gsap from "gsap";

let pending = null;
let getClone = null;
let notify = null;

export function flightPending() {
  return pending;
}

export function registerFlightHost(getter, onChange) {
  getClone = getter;
  notify = onChange;
  return () => {
    if (getClone === getter) { getClone = null; notify = null; }
  };
}

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function captureFlight(slug, el, bgEl = el) {
  if (!el || reduced()) return;
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const cs = getComputedStyle(bgEl);
  const img = bgEl.matches?.("img") ? bgEl : bgEl.querySelector?.("img");
  pending = {
    slug,
    bg: cs.background,
    src: img ? (img.currentSrc || img.src) : null,
    rect: {left: r.left, top: r.top, width: r.width, height: r.height},
    radius: cs.borderRadius || "0px",
  };
  notify?.();
}

export function playFlight(slug, target) {
  return new Promise((resolve) => {
    const p = pending;
    const clone = getClone?.();
    if (!p || p.slug !== slug || !clone || !target || reduced()) {
      pending = null; notify?.(); return resolve(false);
    }
    const r = target.getBoundingClientRect();
    if (!r.width || !r.height) { pending = null; notify?.(); return resolve(false); }
    const rad = getComputedStyle(target).borderRadius || "0px";
    // FLIP via transform only (compositor): the clone is sized/placed at the
    // target rect once, then translated+scaled from the source rect. No
    // width/height animation, so no per-frame repaint of the background.
    gsap.set(clone, {
      left: r.left, top: r.top, width: r.width, height: r.height,
      borderRadius: p.radius, transformOrigin: "0 0",
      x: p.rect.left - r.left, y: p.rect.top - r.top,
      scaleX: p.rect.width / r.width, scaleY: p.rect.height / r.height,
    });
    gsap.to(clone, {
      x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: rad,
      duration: 0.9, ease: "power3.inOut",
      onComplete: () => { pending = null; notify?.(); resolve(true); },
    });
  });
}

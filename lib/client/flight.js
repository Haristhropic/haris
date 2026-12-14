// Shared-element flight for project covers, mirroring the reference
// site's bundle logic: at click, capture the cover's rect/radius/background;
// on the destination page a fixed clone (rendered by FlightClone) animates
// from that rect to the hero shot's rect (0.9s power3.inOut) while the real
// hero stays hidden, then the clone unmounts and the hero is revealed.
//
// FlightClone must mount in (site)/layout OUTSIDE SmoothScroll: the Lenis
// wrapper is a transformed ancestor, which becomes the containing block
// for fixed elements and would break the clone's rect math. The host and
// this module communicate via a window "flightchange" event plus the
// #flight-clone element — there is no registration callback.
import gsap from "gsap";

let pending = null;

const notifyPending = () => {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("flightchange"));
};

export function flightPending() {
  return pending;
}

// True when a pending flight owns the entrance for this pathname (the
// destination segment matches the captured slug) — callers such as the
// page template use this to stay static while the clone flies in.
export function flightOwnsEntrance(pathname) {
  if (!pending || !pathname) return false;
  const seg = pathname.replace(/\/+$/, "").split("/").pop();
  return pending.slug === seg;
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
  notifyPending();
}

// Capture a preview element inside a host container by its slug marker
// ([data-flight-item="<slug>"]), so callers don't depend on child order.
export function captureFlightFromHost(slug, hostEl) {
  if (!hostEl) return;
  const sel = typeof CSS !== "undefined" && CSS.escape ? CSS.escape(slug) : slug;
  const el = hostEl.querySelector(`[data-flight-item="${sel}"]`);
  if (el) captureFlight(slug, hostEl, el);
}

// Capture the [data-flight] descendant of a clicked link (next-project
// band and homepage rows) so link components don't know the marker selector.
export function captureFlightFromLink(slug, linkEl) {
  const el = linkEl?.querySelector?.("[data-flight]");
  if (el) captureFlight(slug, el);
}

export function playFlight(slug, target) {
  return new Promise((resolve) => {
    const p = pending;
    const clone = typeof document !== "undefined" ? document.getElementById("flight-clone") : null;
    if (!p || p.slug !== slug || !clone || !target || reduced()) {
      pending = null; notifyPending(); return resolve(false);
    }
    const r = target.getBoundingClientRect();
    if (!r.width || !r.height) { pending = null; notifyPending(); return resolve(false); }
    const rad = getComputedStyle(target).borderRadius || "0px";
    // Reference-exact tween (their bundle): place the clone at the source
    // rect, then animate left/top/width/height/borderRadius to the target
    // rect over 0.9s power3.inOut. Layout animation, not a transform FLIP —
    // identical code path to the reference, quirks included.
    gsap.set(clone, {
      clearProps: "transform",
      left: p.rect.left, top: p.rect.top, width: p.rect.width, height: p.rect.height,
      borderRadius: p.radius, transformOrigin: "0 0",
    });
    gsap.to(clone, {
      left: r.left, top: r.top, width: r.width, height: r.height, borderRadius: rad,
      duration: 0.9, ease: "power3.inOut",
      onComplete: () => { pending = null; notifyPending(); resolve(true); },
    });
  });
}

// Destination-side lifecycle for the hero shot: when a flight is pending
// for this slug, hide the real target, play the flight on the next frame,
// then reveal the target on landing (also when play resolves false, e.g.
// reduced motion mid-flight). The clone has been mounted at the source
// rect since capture, so no settle frame is needed before the tween.
export function mountFlightTarget(slug, el) {
  if (!el || !pending || pending.slug !== slug) return () => {};
  el.style.animation = "none";
  el.style.opacity = "0";
  const raf = requestAnimationFrame(() => {
    playFlight(slug, el).then(() => { el.style.opacity = "1"; });
  });
  return () => { cancelAnimationFrame(raf); };
}

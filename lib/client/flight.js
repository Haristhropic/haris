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
let pending = null;

const notifyPending = () => {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("flightchange"));
};

// Clears the pending flight and the VT-suppression class (chrome.css)
// together, so the root view transition only stays muted while a clone
// is actually flying.
const clearPending = () => {
  pending = null;
  if (typeof document !== "undefined") document.documentElement.classList.remove("flight-pending");
  notifyPending();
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
  if (typeof document !== "undefined") document.documentElement.classList.add("flight-pending");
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

// power3.inOut (GSAP cubic in-out) as a pure function of normalized time.
export const flightEaseInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const radiusPx = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

// Clone rect at normalized time t: left/top/width/height/borderRadius
// interpolated between the source and target rects with flightEaseInOut —
// the same values the reference GSAP tween produces, as a pure function.
export function flightRectAt(src, dst, srcRadius, dstRadius, t) {
  const e = flightEaseInOut(Math.min(1, Math.max(0, t)));
  const lerp = (a, b) => a + (b - a) * e;
  return {
    left: lerp(src.left, dst.left), top: lerp(src.top, dst.top),
    width: lerp(src.width, dst.width), height: lerp(src.height, dst.height),
    borderRadius: `${lerp(radiusPx(srcRadius), radiusPx(dstRadius))}px`,
  };
}

const FLIGHT_MS = 900;

export function playFlight(slug, target) {
  return new Promise((resolve) => {
    const p = pending;
    const clone = typeof document !== "undefined" ? document.getElementById("flight-clone") : null;
    if (!p || p.slug !== slug || !clone || !target || reduced()) {
      clearPending(); return resolve(false);
    }
    const r = target.getBoundingClientRect();
    if (!r.width || !r.height) { clearPending(); return resolve(false); }
    const rad = getComputedStyle(target).borderRadius || "0px";
    const dst = {left: r.left, top: r.top, width: r.width, height: r.height};
    clone.style.transform = "";
    const apply = (t) => {
      const f = flightRectAt(p.rect, dst, p.radius, rad, t);
      clone.style.left = `${f.left}px`;
      clone.style.top = `${f.top}px`;
      clone.style.width = `${f.width}px`;
      clone.style.height = `${f.height}px`;
      clone.style.borderRadius = f.borderRadius;
    };
    apply(0);
    // Clock-driven progress, not GSAP ticker: position is a pure function
    // of elapsed real time, so a paused/throttled rAF (route fetch, view
    // transition, tab jank) resumes at the correct place instead of
    // jumping ahead — gsap.ticker.lagSmoothing(0) for Lenis made the
    // ticker-driven tween teleport after any stall. Values identical to
    // the reference .9s power3.inOut tween.
    const start = performance.now();
    const step = () => {
      const t = (performance.now() - start) / FLIGHT_MS;
      if (t >= 1) {
        apply(1);
        clearPending(); resolve(true);
        return;
      }
      apply(t);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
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

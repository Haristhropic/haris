// Shared-element flight for project covers: at click, capture the
// cover's rect/radius/background;
// on the destination page a fixed clone (rendered by FlightClone) animates
// from that rect to the hero shot's rect (power3.inOut) while the real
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

// Default flight duration; the /work hover preview flies slower (below)
// so the cover-to-hero morph reads as a deliberate glide, not a snap.
const DEFAULT_FLIGHT_MS = 900;
const WORK_PREVIEW_FLIGHT_MS = 2000;

export function captureFlight(slug, el, bgEl = el, durationMs = DEFAULT_FLIGHT_MS, ease = flightEaseInOut) {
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
    durationMs: durationMs || DEFAULT_FLIGHT_MS,
    ease,
    capturedAt: performance.now(),
  };
  notifyPending();
}

// Capture a preview element inside a host container by its slug marker
// ([data-flight-item="<slug>"]), so callers don't depend on child order.
export function captureFlightFromHost(slug, hostEl) {
  if (!hostEl) return;
  const sel = typeof CSS !== "undefined" && CSS.escape ? CSS.escape(slug) : slug;
  const el = hostEl.querySelector(`[data-flight-item="${sel}"]`);
  // The 2s glide uses a quadratic ease: cubic-in-out over 2s barely moves
  // for the first ~300ms (zero initial velocity), which reads as a freeze
  // followed by a rush. Quadratic starts visibly sliding immediately.
  if (el) captureFlight(slug, hostEl, el, WORK_PREVIEW_FLIGHT_MS, flightEaseInOutQuad);
}

// Capture the [data-flight] descendant of a clicked link (next-project
// band and homepage rows) so link components don't know the marker selector.
export function captureFlightFromLink(slug, linkEl) {
  const el = linkEl?.querySelector?.("[data-flight]");
  if (el) captureFlight(slug, el);
}

// power3.inOut (GSAP cubic in-out) as a pure function of normalized time.
export const flightEaseInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// power2.inOut (quadratic): gentler ease-in, so a long flight is visibly
// moving from its first frames instead of sitting still then rushing.
export const flightEaseInOutQuad = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

const radiusPx = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

// Clone rect at normalized time t: left/top/width/height/borderRadius
// interpolated between the source and target rects with the given ease
// (flightEaseInOut by default), as a pure function.
export function flightRectAt(src, dst, srcRadius, dstRadius, t, ease = flightEaseInOut) {
  const e = ease(Math.min(1, Math.max(0, t)));
  const lerp = (a, b) => a + (b - a) * e;
  return {
    left: lerp(src.left, dst.left), top: lerp(src.top, dst.top),
    width: lerp(src.width, dst.width), height: lerp(src.height, dst.height),
    borderRadius: `${lerp(radiusPx(srcRadius), radiusPx(dstRadius))}px`,
  };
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
    const dst = {left: r.left, top: r.top, width: r.width, height: r.height};
    clone.style.transform = "";
    const ease = p.ease || flightEaseInOut;
    const apply = (t) => {
      const f = flightRectAt(p.rect, dst, p.radius, rad, t, ease);
      clone.style.left = `${f.left}px`;
      clone.style.top = `${f.top}px`;
      clone.style.width = `${f.width}px`;
      clone.style.height = `${f.height}px`;
      clone.style.borderRadius = f.borderRadius;
    };
    // Clock-driven progress, not GSAP ticker: position is a pure function
    // of elapsed real time, so a paused/throttled rAF (route fetch, view
    // transition, tab jank) resumes at the correct place instead of
    // jumping ahead — gsap.ticker.lagSmoothing(0) for Lenis made the
    // ticker-driven tween teleport after any stall. The clock starts at
    // capture (capped at 25% of the duration) so navigation/fetch time
    // does not read as a freeze after the click. Durations/eases differ
    // per capture: 2s quadratic ease from the /work hover preview (visible
    // motion from the first frame), 0.9s cubic from link thumbnails.
    const durationMs = p.durationMs || DEFAULT_FLIGHT_MS;
    const now0 = performance.now();
    const transit = p.capturedAt ? Math.min(Math.max(0, now0 - p.capturedAt), durationMs * 0.25) : 0;
    const start = now0 - transit;
    apply(transit / durationMs);
    const step = () => {
      const t = (performance.now() - start) / durationMs;
      if (t >= 1) {
        apply(1);
        pending = null; notifyPending(); resolve(true);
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

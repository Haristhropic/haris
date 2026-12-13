"use client";
// First hero shot on a work detail page. When a flight is pending for this
// slug, the real shot hides and the clone flies onto its rect; the shot is
// revealed again when the clone lands. Direct visits are unaffected.
import {useLayoutEffect, useRef} from "react";
import {flightPending, playFlight} from "@/lib/flight";
import Shot from "./Shot";

export default function FlightShot({slug, accent, label, src}) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const p = flightPending();
    if (!el || !p || p.slug !== slug) return;
    el.style.animation = "none";
    el.style.opacity = "0";
    let raf2;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        playFlight(slug, el).then(() => { el.style.opacity = "1"; });
      });
    });
    return () => { cancelAnimationFrame(raf1); if (raf2) cancelAnimationFrame(raf2); };
  }, [slug]);

  return (
    <span ref={ref} className="flight-target">
      <Shot accent={accent} label={label} src={src} />
    </span>
  );
}

"use client";
// First hero shot on a work detail page. When a flight is pending for this
// slug, the real shot hides and the clone flies onto its rect; the shot is
// revealed again when the clone lands. Direct visits are unaffected.
import {useLayoutEffect, useRef} from "react";
import {mountFlightTarget} from "@/lib/client/flight";
import Shot from "./Shot";

export default function FlightShot({slug, accent, label, src}) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    return el ? mountFlightTarget(slug, el) : undefined;
  }, [slug]);

  return (
    <span ref={ref} className="flight-target">
      <Shot accent={accent} label={label} src={src} />
    </span>
  );
}

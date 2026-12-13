"use client";
// Layout-level host for the flight clone: renders the fixed element that
// playFlight animates between the next-project band and the hero shot.
import {useEffect, useRef, useState} from "react";
import {flightPending, registerFlightHost} from "@/lib/client/flight";

export default function FlightClone() {
  const ref = useRef(null);
  const [, force] = useState(0);

  useEffect(() => registerFlightHost(() => ref.current, () => force((x) => x + 1)), []);

  const p = flightPending();
  if (!p) return null;
  const style = {
    position: "fixed", left: p.rect.left, top: p.rect.top,
    width: p.rect.width, height: p.rect.height, borderRadius: p.radius,
    zIndex: 190, pointerEvents: "none",
    willChange: "left, top, width, height",
  };
  if (p.src) return <img ref={ref} src={p.src} alt="" aria-hidden="true" style={{...style, objectFit: "cover"}} />;
  return <div ref={ref} aria-hidden="true" style={{...style, background: p.bg}} />;
}

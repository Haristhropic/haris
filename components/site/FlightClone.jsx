"use client";
// Layout-level host for the flight clone: renders the fixed element that
// playFlight animates between a project cover and the hero shot. Mounted
// in (site)/layout outside SmoothScroll (see lib/client/flight.js for why
// placement matters). Re-renders on flight.js "flightchange" events.
import {useEffect, useState} from "react";
import {flightPending} from "@/lib/client/flight";

export default function FlightClone() {
  const [, force] = useState(0);

  useEffect(() => {
    const onChange = () => force((x) => x + 1);
    window.addEventListener("flightchange", onChange);
    return () => window.removeEventListener("flightchange", onChange);
  }, []);

  const p = flightPending();
  if (!p) return null;
  const style = {
    position: "fixed", left: p.rect.left, top: p.rect.top,
    width: p.rect.width, height: p.rect.height, borderRadius: p.radius,
    zIndex: 190, pointerEvents: "none",
    willChange: "left, top, width, height",
  };
  if (p.src) return <img id="flight-clone" src={p.src} alt="" aria-hidden="true" style={{...style, objectFit: "cover"}} />;
  return <div id="flight-clone" aria-hidden="true" style={{...style, background: p.bg}} />;
}

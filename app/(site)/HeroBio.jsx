"use client";
// Hero bio paragraph with a first-load word stagger reveal (CSS keyframes,
// .hero-bio.play in home.css): words fade/rise in one by one, then rest.
// Reduced-motion users get the plain paragraph.
import {Fragment, useEffect, useState} from "react";
import {useReducedMotion} from "@/lib/client/useReducedMotion";
import {appLoaded, onAppLoaded} from "@/lib/loaded";

export default function HeroBio({text}) {
  const TEXT = text || "";
  const reduce = useReducedMotion();
  // Words only rise after the loader finishes (lib/loaded gate).
  const [ready, setReady] = useState(false);
  useEffect(() => (appLoaded() ? (setReady(true), () => {}) : onAppLoaded(() => setReady(true))), []);
  if (reduce) return <p className="hero-bio">{TEXT}</p>;
  const words = TEXT.split(" ");
  return (
    <p className={`hero-bio${ready ? " play" : ""}`} aria-label={TEXT}>
      {words.map((w, i) => (
        <Fragment key={i}>
          {/* Space lives between spans: inside inline-block it would collapse. */}
          <span aria-hidden="true" className="w" style={{animationDelay: `${0.35 + i * 0.035}s`}}>{w}</span>
          {i < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </p>
  );
}

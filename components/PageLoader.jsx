"use client";
// Page loader overlay: plays on first load (~1.8s) and on every route change
// (~0.9s) — name reveal + determinate progress bar + percent counter, then
// the panel sweeps up. Locks body scroll while visible; skipped entirely
// for prefers-reduced-motion users.
import {useEffect, useRef, useState} from "react";
import {usePathname} from "next/navigation";
import {AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform} from "framer-motion";

const NAME = "RAHMAD HARIS";
const EASE = [0.65, 0, 0.15, 1];

const letter = {
  hidden: {y: "110%"},
  show: (i) => ({y: "0%", transition: {duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.08 + i * 0.045}}),
};

export default function PageLoader() {
  const reduce = useReducedMotion();
  const pathname = usePathname();
  const progress = useMotionValue(0);
  const counter = useTransform(progress, (v) => `${Math.round(v)}%`);
  const fillScale = useTransform(progress, (v) => v / 100);
  const [phase, setPhase] = useState("initial"); // initial | nav | idle
  const firstPath = useRef(pathname);

  // First load sequence.
  useEffect(() => {
    if (reduce) { setPhase("idle"); return; }
    const controls = animate(progress, 100, {
      duration: 1.8, ease: EASE, delay: 0.15,
      onComplete: () => setPhase("idle"),
    });
    return () => controls.stop();
  }, [reduce, progress]);

  // Route-change sequences (skip the initial mount — handled above).
  useEffect(() => {
    if (pathname === firstPath.current || reduce) return;
    progress.jump(0);
    setPhase("nav");
    const controls = animate(progress, 100, {
      duration: 0.9, ease: EASE,
      onComplete: () => setPhase("idle"),
    });
    return () => controls.stop();
  }, [pathname, reduce, progress]);

  // Lock scroll while the loader is on screen.
  useEffect(() => {
    if (phase === "idle") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [phase]);

  if (reduce) return null;

  return (
    <AnimatePresence>
      {phase !== "idle" && (
        <motion.div
          className="page-loader"
          exit={{y: "-100%"}}
          transition={{duration: 0.7, ease: [0.76, 0, 0.24, 1]}}
          role="status"
          aria-label="Loading"
        >
          <div className="page-loader-name" aria-hidden="true">
            {NAME.split("").map((ch, i) => (
              <span key={i} className="loader-letter-mask">
                <motion.span className="loader-letter" custom={i} variants={letter} initial="hidden" animate="show">
                  {ch === " " ? "\u00A0" : ch}
                </motion.span>
              </span>
            ))}
          </div>
          <p className="page-loader-sub" aria-hidden="true">Portfolio ©2026</p>
          <motion.span className="page-loader-count" aria-hidden="true">{counter}</motion.span>
          <div className="page-loader-track" aria-hidden="true">
            <motion.div className="page-loader-fill" style={{scaleX: fillScale}} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";
// Hero bio paragraph with a first-load Framer Motion reveal: words fade/rise in
// one by one (staggered), then rest. Reduced-motion users get the plain paragraph.
import {useEffect, useState} from "react";
import {motion, useReducedMotion} from "framer-motion";
import {appLoaded, onAppLoaded} from "@/lib/loaded";

const TEXT = "I design and run the infrastructure behind websites, stores, platforms and apps. Cloud architecture, CI/CD, containers and security work as one system, so launches stay fast, observable and online.";

const container = {
  hidden: {},
  show: {transition: {staggerChildren: 0.035, delayChildren: 0.35}},
};
const word = {
  hidden: {opacity: 0, y: 10},
  show: {opacity: 1, y: 0, transition: {duration: 0.45, ease: [0.22, 1, 0.36, 1]}},
};

export default function HeroBio() {
  const reduce = useReducedMotion();
  // Words only rise after the loader finishes (lib/loaded gate).
  const [ready, setReady] = useState(false);
  useEffect(() => (appLoaded() ? (setReady(true), () => {}) : onAppLoaded(() => setReady(true))), []);
  if (reduce) return <p className="hero-bio">{TEXT}</p>;
  return (
    <motion.p
      className="hero-bio"
      variants={container}
      initial="hidden"
      animate={ready ? "show" : "hidden"}
      aria-label={TEXT}
    >
      {TEXT.split(" ").map((w, i) => (
        <motion.span key={i} variants={word} aria-hidden="true">
          {w}
          {i < TEXT.split(" ").length - 1 ? " " : ""}
        </motion.span>
      ))}
    </motion.p>
  );
}

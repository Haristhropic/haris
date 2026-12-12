"use client";
// Hero bio paragraph with a first-load Framer Motion reveal: words fade/rise in
// one by one (staggered), then rest. Reduced-motion users get the plain paragraph.
import {motion, useReducedMotion} from "framer-motion";

const TEXT = "Whether it’s a website, an online store, a platform or a mobile app — I take it from the first idea to launch, so design, interaction and engineering work as one system and the result actually performs.";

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
  if (reduce) return <p className="hero-bio">{TEXT}</p>;
  return (
    <motion.p
      className="hero-bio"
      variants={container}
      initial="hidden"
      animate="show"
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

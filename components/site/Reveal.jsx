"use client";
// Scroll-entry reveal via GSAP ScrollTrigger (transform/opacity only),
// with prefers-reduced-motion respected (CSS also forces .reveal visible under reduced motion).
import {useEffect, useRef} from "react";
import gsap from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";

export default function Reveal({children, className = "", as: Tag = "div", y = 14, ...rest}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.add("in"); return; }
    let ctx;
    const init = () => {
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.fromTo(el, {y, autoAlpha: 0}, {
          y: 0, autoAlpha: 1, duration: 0.6, ease: "power3.out",
          scrollTrigger: {trigger: el, start: "top 88%", once: true},
        });
      });
    };
    init();
    return () => { if (ctx) ctx.revert(); };
  }, []);
  return <Tag ref={ref} className={`reveal ${className}`} {...rest}>{children}</Tag>;
}

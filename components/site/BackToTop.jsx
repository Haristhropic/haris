"use client";
import {useLenis} from "lenis/react";

export default function BackToTop() {
  const lenis = useLenis();
  return (
    <button
      type="button"
      className="to-top"
      onClick={() => {
        if (lenis) lenis.scrollTo(0, {duration: 1.2});
        else window.scrollTo({top: 0, behavior: "smooth"});
      }}
    >
      Back to top <span aria-hidden="true">↑</span>
    </button>
  );
}

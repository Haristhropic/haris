"use client";
// Floating clouds in the footer corner: a large outline cloud and a smaller
// one behind it, drifting slowly in opposite phases. Hover pauses the drift
// and puffs the clouds up slightly. Clicking glides back to the top.
import {useLenis} from "lenis/react";

export default function FooterCloud() {
  const lenis = useLenis();
  return (
    <button
      type="button"
      className="foot-cloud"
      aria-label="Back to top"
      onClick={() => {
        if (lenis) lenis.scrollTo(0, {duration: 1.2});
        else window.scrollTo({top: 0, behavior: "smooth"});
      }}
    >
      <svg viewBox="0 0 200 120" width="200" height="120" aria-hidden="true">
        <g className="cloud-small" stroke="#171717" strokeWidth="1.5" strokeLinejoin="round">
          <path transform="translate(122,2) scale(.52)" d="M40 84 H150 C162 84 170 76 168 66 C166 56 158 52 150 53 C146 40 134 32 120 34 C112 22 96 18 84 24 C70 24 58 34 56 46 C44 46 34 54 34 66 C34 76 30 84 40 84 Z" fill="#dededb" />
        </g>
        <g className="cloud-main" stroke="#171717" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M38 88 H152 C164 88 172 80 170 70 C168 60 160 56 152 57 C148 44 136 36 122 38 C114 26 98 22 86 28 C72 28 60 38 58 50 C46 50 36 58 36 70 C36 80 32 88 38 88 Z" fill="#f7f6f2" />
        </g>
      </svg>
    </button>
  );
}

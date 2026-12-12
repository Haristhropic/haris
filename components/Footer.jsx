import Link from "next/link";
import BackToTop from "./BackToTop";

const FOOT_NAV = [["Work", "/work"], ["Notes", "/notes"], ["About", "/about"], ["Contact", "/contact"]];

export default function Footer() {
  return (
    <footer className="closing">
      <div className="closing-main">
        <div className="closing-top">
          <nav className="foot-nav" aria-label="Footer">
            {FOOT_NAV.map(([t, u]) => <Link key={u} href={u}>{t}</Link>)}
          </nav>
          <svg className="arrow" viewBox="0 0 150 110" fill="none" stroke="#171717" strokeWidth="1.5" aria-hidden="true"><path d="M55 12 H138 V95 M138 12 L12 98" /></svg>
        </div>
        <Link className="closing-cta" href="/contact">
          Have an idea<br />worth building?
          <small>Tell me what you’re trying to build.<br />I’ll tell you how I’d approach it.</small>
        </Link>
        <div className="contacts">
          <div><span>Email</span><a className="c-value" href="mailto:hrisscloud@gmail.com">hrisscloud@gmail.com</a></div>
          <div><span>LinkedIn</span><a className="c-value" href="https://www.linkedin.com/in/rahmad-haris-958142384/" target="_blank" rel="noreferrer">/in/rahmad-haris-958142384</a></div>
          <div><span>Location</span>Sidoarjo, Indonesia</div>
          <div><span>Available</span><span className="avail">Worldwide</span></div>
        </div>
        <div className="closing-bottom">
          <span>© 2026 RAHMAD HARIS</span>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}

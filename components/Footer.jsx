import Link from "next/link";
import BackToTop from "./BackToTop";
import FooterClouds3D from "./FooterClouds3D";

const FOOT_NAV = [["Work", "/work"], ["Notes", "/notes"], ["About", "/about"], ["Contact", "/contact"]];

export default function Footer() {
  return (
    <footer className="closing">
      <div className="closing-main">
        <div className="closing-top">
          <nav className="foot-nav" aria-label="Footer">
            {FOOT_NAV.map(([t, u]) => <Link key={u} href={u}>{t}</Link>)}
          </nav>
          <FooterClouds3D />
        </div>
        <Link className="closing-cta" href="/contact">
          Have an idea<br />worth building?
          <small>Tell me what you’re trying to run.<br />I’ll tell you how I’d approach it.</small>
        </Link>
        <div className="contacts">
          <div><span>Email</span><a className="c-value" href="mailto:hrisscloud@gmail.com">hrisscloud@gmail.com</a></div>
          <div><span>LinkedIn</span><a className="c-value" href="https://www.linkedin.com/in/rahmad-haris-958142384/" target="_blank" rel="noreferrer">/in/rahmad-haris-958142384</a></div>
          <div><span>Location</span>Sidoarjo, Indonesia</div>
        </div>
        <div className="closing-bottom">
          <span>© 2026 RAHMAD HARIS</span>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}

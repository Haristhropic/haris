import Link from "next/link";
import {Fragment} from "react";
import BackToTop from "./BackToTop";
import FooterClouds3D from "./FooterClouds3D";

const FOOT_NAV = [["Work", "/work"], ["Notes", "/notes"], ["About", "/about"], ["Contact", "/contact"]];
const lines = (s) => String(s || "").split("\n");
const withBreaks = (s) => {
  const ls = lines(s);
  return ls.map((l, i) => <Fragment key={i}>{l}{i < ls.length - 1 && <br />}</Fragment>);
};

export default function Footer({site}) {
  const {identity, footer} = site;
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
          {withBreaks(footer.cta)}
          <small>{withBreaks(footer.note)}</small>
        </Link>
        <div className="contacts">
          <div><span>Email</span><a className="c-value" href={`mailto:${identity.email}`}>{identity.email}</a></div>
          <div><span>LinkedIn</span><a className="c-value" href={identity.linkedin} target="_blank" rel="noreferrer">{identity.linkedinLabel}</a></div>
          <div><span>Location</span>{identity.location}</div>
        </div>
        <div className="closing-bottom">
          <span>{footer.copyright}</span>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}

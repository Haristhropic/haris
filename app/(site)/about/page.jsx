import Link from "next/link";
import Reveal from "@/components/site/Reveal";
import CvDownload from "./CvDownload";
import {getSite} from "@/lib/server/content";
import {safeHttpUrl} from "@/lib/vocabulary";

export const metadata = {title: "About — Website & App Developer"};
export const revalidate = 60;

export default async function AboutPage() {
  const site = await getSite();
  const {about, identity} = site;
  return (
    <>
      <section className="about-hero">
        <h1 className="about-h1">{about.headline}</h1>
        <figure className="portrait">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="portrait-img" src={identity.portrait} alt={identity.name} />
          <Link className="fig-link" href="/work">View work ↗</Link>
        </figure>
      </section>
      <section className="about-details">
        <div className="about-grid">
          <Reveal className="about-copy">
            <span className="about-label">About</span>
            {about.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
            <div className="about-location">
              <span className="about-label">Location</span>
              <p>{identity.location}<br />{about.locationLine2}</p>
            </div>
          </Reveal>
          <Reveal className="about-facts">
            <span className="about-label">Role</span>
            <p>{identity.role}</p>
            <div className="about-contact">
              <span className="about-label">Contact</span>
              <a href={`mailto:${identity.email}`}>{identity.email}</a>
              {safeHttpUrl(identity.linkedin) && <a href={safeHttpUrl(identity.linkedin)} target="_blank" rel="noreferrer">LinkedIn ↗</a>}
              {safeHttpUrl(identity.github) && <a href={safeHttpUrl(identity.github)} target="_blank" rel="noreferrer">GitHub ↗</a>}
            </div>
            <div className="about-outcomes">
              <span className="about-label">What I work on</span>
              <ul>{about.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
            </div>
          </Reveal>
          <Reveal className="about-clients">
            <span className="about-label">Selected projects</span>
            <ul>{about.clients.map((c) => <li key={c}>{c}</li>)}</ul>
          </Reveal>
        </div>
      </section>
      <Reveal><CvDownload cv={site.cv} /></Reveal>
    </>
  );
}

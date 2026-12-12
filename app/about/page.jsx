import Link from "next/link";
import Reveal from "@/components/Reveal";

export const metadata = {title: "About — Website & App Developer"};

const OUTCOMES = ["Clearer product direction", "Conversion-focused customer journeys", "Digital experiences people understand", "E-commerce built to sell and scale", "Content systems teams can run", "Reliable technical foundations", "Useful AI workflows", "Faster, more visible websites"];
const CLIENTS = ["Entrevue", "Varta Project", "SN Media", "Divenco", "Caustica", "Omar Harfouch", "Archviz World", "Barre Muse", "777 Pets", "The Esports Ads", "Pogo", "Hata", "Appen", "Materials In"];

export default function AboutPage() {
  return (
    <>
      <section className="about-hero">
        <h1 className="about-h1">Digital products that give businesses clarity, momentum and a stronger path to growth.</h1>
        <figure className="portrait ph" style={{"--acc": "#a89a86"}} role="img" aria-label="Rahmad Haris">
          <Link className="fig-link" href="/work">View work ↗</Link>
        </figure>
      </section>
      <section className="about-details">
        <p className="about-label">About</p>
        <div className="about-grid">
          <Reveal className="about-copy">
            <p>Most digital problems are business problems in disguise: a website that does not earn trust, a store that makes buying harder, or tools that slow a team down. The goal is not simply a new interface — it is a clearer route from attention to action.</p>
            <p>The work begins with the decision that needs to improve: attracting the right customers, converting demand, launching an offer or making everyday operations simpler. The result is a product people can use without friction and a business can build on with confidence.</p>
            <div className="about-location">
              <span className="meta-s">Location</span>
              <p>Sidoarjo, Indonesia<br />Working worldwide</p>
            </div>
          </Reveal>
          <Reveal className="about-facts">
            <p>Chief Technology Officer — Kyiv Academy of Media Arts</p>
            <div className="about-contact">
              <span className="meta-s">Contact</span>
              <a href="mailto:hrisscloud@gmail.com">hrisscloud@gmail.com</a>
              <a href="https://www.linkedin.com/in/rahmad-haris-958142384/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
            </div>
            <div className="about-outcomes">
              <span className="meta-s">Business outcomes</span>
              <ul>{OUTCOMES.map((o) => <li key={o}>{o}</li>)}</ul>
            </div>
          </Reveal>
          <Reveal className="about-clients">
            <ul>{CLIENTS.map((c) => <li key={c}>{c}</li>)}</ul>
          </Reveal>
        </div>
      </section>
    </>
  );
}

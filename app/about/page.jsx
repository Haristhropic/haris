import Link from "next/link";
import Reveal from "@/components/Reveal";
import CvDownload from "@/components/CvDownload";

export const metadata = {title: "About — Website & App Developer"};

const OUTCOMES = ["Cloud architecture on AWS", "CI/CD pipelines and automation", "Containers and orchestration with Docker", "Infrastructure as Code with Terraform", "Linux servers and networking", "Monitoring with Grafana and Uptime Kuma", "Security and SIEM operations with Wazuh"];
const CLIENTS = ["Safetylog Website", "AWS Infrastructure", "SKOMDA Website", "Uptime Kuma API monitoring", "Entrevue newsroom platform", "777 Pets store", "Pur Black commerce", "SN Media platform"];

export default function AboutPage() {
  return (
    <>
      <section className="about-hero">
        <h1 className="about-h1">Cloud and DevOps engineer building secure infrastructure for the modern web.</h1>
        <figure className="portrait">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="portrait-img" src="/about-portrait.jpg?v=2" alt="Rahmad Haris" />
          <Link className="fig-link" href="/work">View work ↗</Link>
        </figure>
      </section>
      <section className="about-details">
        <div className="about-grid">
          <Reveal className="about-copy">
            <span className="about-label">About</span>
            <p>I am a cloud and DevOps engineer based in Sidoarjo, Indonesia. I design scalable architectures, automate deployments, and look after the security of the systems behind websites, stores and platforms.</p>
            <p>The work starts where the code ends: pipelines that ship safely, containers that run the same everywhere, servers that get patched on schedule, and monitoring that tells you something is wrong before your users do. I am open to internship and full-time roles in cloud, DevOps and security.</p>
            <div className="about-location">
              <span className="about-label">Location</span>
              <p>Sidoarjo, Indonesia<br />Working worldwide</p>
            </div>
          </Reveal>
          <Reveal className="about-facts">
            <span className="about-label">Role</span>
            <p>Cloud &amp; DevOps Engineer — infrastructure, security and web programming</p>
            <div className="about-contact">
              <span className="about-label">Contact</span>
              <a href="mailto:hrisscloud@gmail.com">hrisscloud@gmail.com</a>
              <a href="https://www.linkedin.com/in/rahmad-haris-958142384/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
            </div>
            <div className="about-outcomes">
              <span className="about-label">What I work on</span>
              <ul>{OUTCOMES.map((o) => <li key={o}>{o}</li>)}</ul>
            </div>
          </Reveal>
          <Reveal className="about-clients">
            <span className="about-label">Selected projects</span>
            <ul>{CLIENTS.map((c) => <li key={c}>{c}</li>)}</ul>
          </Reveal>
        </div>
      </section>
      <Reveal><CvDownload /></Reveal>
    </>
  );
}

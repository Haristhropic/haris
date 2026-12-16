"use client";
// Certificates archive (served at /notes): domain filters + a uniform
// grid of credential cards (no featured item; every credential equal).
// Data reuses the notes table (Phase 1 mapping): meta is "Issuer · Year",
// tags are the skills, image is the certificate document.
import {useState} from "react";
import Link from "next/link";
import SmartImg from "@/components/site/SmartImg";
import {CERT_CATEGORIES, CERT_CATEGORY_LABELS} from "@/lib/vocabulary";
import {skillsOf} from "@/lib/certificates";

function Doc({src, seed, title}) {
  return (
    <span className="cert-doc">
      <SmartImg src={src} seed={seed} w={800} h={520} loading="lazy" alt={`${title} certificate`} />
    </span>
  );
}

function Skills({tags, limit}) {
  const skills = skillsOf(tags);
  if (!skills.length) return null;
  const shown = limit ? skills.slice(0, limit) : skills;
  return (
    <span className="cert-skills">
      {shown.map((s) => <span key={s} className="cert-chip">{s}</span>)}
      {limit && skills.length > limit && <span className="cert-chip">+{skills.length - limit} more</span>}
    </span>
  );
}

export default function CertificatesArchive({certs}) {
  const [filter, setFilter] = useState("all");
  const filters = [["all", "All"], ...CERT_CATEGORIES.filter((c) => certs.some((n) => n.cat === c)).map((c) => [c, CERT_CATEGORY_LABELS[c]])];
  const visible = certs.filter((n) => filter === "all" || n.cat === filter);
  const count = (f) => f === "all" ? certs.length : certs.filter((n) => n.cat === f).length;

  return (
    <>
      <div className="filters certs-filters" role="group" aria-label="Filter certificates by domain">
        {filters.map(([id, label]) => (
          <button key={id} type="button" className={`filter-btn${filter === id ? " active" : ""}`}
            aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {label}<sup>{count(id)}</sup>
          </button>
        ))}
      </div>

      {visible.length === 0 && <p className="cert-empty">No credentials in this domain yet.</p>}

      <div className="cert-grid" key={filter}>
        {visible.map((n, i) => (
          <Link key={n.slug} className="cert-card" href={`/notes/${n.slug}`} style={{animationDelay: `${i * 40}ms`}}>
            <Doc src={n.image} seed={n.slug} title={n.title} />
            <span className="cert-meta"><span>{n.meta}</span><span>{CERT_CATEGORY_LABELS[n.cat] || n.cat}</span></span>
            <span className="cert-title">{n.title}</span>
            <span className="cert-desc">{n.desc}</span>
            <Skills tags={n.tags} limit={3} />
          </Link>
        ))}
      </div>
    </>
  );
}

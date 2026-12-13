"use client";
// Notes index: category filters + lead card + 2-column grid of framed
// browser/phone mock cards, mirroring https://serhiirohachov.com/notes/.
// Data comes from the server page (Neon DB via lib/content.js).
import {useState} from "react";
import Link from "next/link";

const CAT_ORDER = ["websites", "stores", "platforms", "personal", "apps"];
const CAT_LABELS = {websites: "Websites", stores: "Stores", platforms: "Platforms", personal: "Personal sites", apps: "Apps"};
const ACCENTS = ["#b8a888", "#8a9a8e", "#c9b8a3", "#7d8b96", "#a98a68", "#98a48f"];

const imgFallback = (slug) => (e) => {
  const el = e.currentTarget;
  if (el.dataset.fb) return;
  el.dataset.fb = "1";
  el.src = `https://picsum.photos/seed/${slug}/800/520`;
};

function Media({accent, phone, slug, img}) {
  return (
    <span className="note-media">
      <span className="note-browser">
        <span className="note-bar" aria-hidden="true"><i /><i /><i /></span>
        <span className="note-screen ph" style={{"--acc": accent}}><img src={img || `/notes/${slug}.jpg`} alt="" loading="lazy" onError={imgFallback(slug)} /></span>
      </span>
      {phone && (
        <span className="note-phone" aria-hidden="true">
          <span className="note-screen ph" style={{"--acc": accent}}><img src={img || `/notes/${slug}.jpg`} alt="" loading="lazy" onError={imgFallback(slug)} /></span>
        </span>
      )}
    </span>
  );
}

function CardBody({n}) {
  return (
    <>
      <span className="note-meta">{n.meta}</span>
      <span className="note-title">{n.title}</span>
      <span className="note-desc">{n.desc}</span>
    </>
  );
}

export default function NotesArchive({notes}) {
  const [filter, setFilter] = useState("all");
  const filters = [["all", "All"], ...CAT_ORDER.filter((c) => notes.some((n) => n.cat === c)).map((c) => [c, CAT_LABELS[c]])];
  const visible = notes.filter((n) => filter === "all" || n.cat === filter);
  const count = (f) => f === "all" ? notes.length : notes.filter((n) => n.cat === f).length;
  const [lead, ...rest] = visible;

  return (
    <>
      <div className="filters notes-filters" role="group" aria-label="Filter notes by category">
        {filters.map(([id, label]) => (
          <button key={id} type="button" className={`filter-btn${filter === id ? " active" : ""}`}
            aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {label}<sup>{count(id)}</sup>
          </button>
        ))}
      </div>

      {lead && (
        <Link className="note-lead-card" href={`/notes/${lead.slug}`} style={{animationDelay: "0ms"}}>
          <Media accent={ACCENTS[0]} phone={false} slug={lead.slug} img={lead.image} />
          <span className="note-lead-body"><CardBody n={lead} /></span>
        </Link>
      )}

      <div className="notes-grid" key={filter}>
        {rest.map((n, i) => (
          <Link key={n.slug} className="note-card" href={`/notes/${n.slug}`} style={{animationDelay: `${i * 40}ms`}}>
            <Media accent={ACCENTS[(i + 1) % ACCENTS.length]} phone slug={n.slug} img={n.image} />
            <CardBody n={n} />
          </Link>
        ))}
      </div>
    </>
  );
}

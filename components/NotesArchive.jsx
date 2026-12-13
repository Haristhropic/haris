"use client";
// Notes index: category filters + lead card + 2-column grid of framed
// browser/phone mock cards, mirroring https://serhiirohachov.com/notes/.
import {useState} from "react";
import Link from "next/link";
import {NOTES} from "@/lib/data";
import {NOTE_META, NOTE_CAT, NOTE_DESC} from "@/lib/notes-data";

const FILTERS = [["all", "All"], ["websites", "Websites"], ["stores", "Stores"], ["platforms", "Platforms"]];
// The index shows exactly three notes: one per remaining category.
const DISPLAY_SLUGS = ["a-kindergarten-before-the-photo-shoot", "dont-fight-the-clothes", "one-newsroom-two-surfaces"];
const DISPLAY = DISPLAY_SLUGS.map((s) => NOTES.find((n) => n.slug === s)).filter(Boolean);
const ACCENTS = ["#b8a888", "#8a9a8e", "#c9b8a3", "#7d8b96", "#a98a68", "#98a48f"];

function Media({accent, phone, src}) {
  return (
    <span className="note-media">
      <span className="note-browser">
        <span className="note-bar" aria-hidden="true"><i /><i /><i /></span>
        <span className="note-screen ph" style={{"--acc": accent}}>{src && <img src={src} alt="" loading="lazy" />}</span>
      </span>
      {phone && (
        <span className="note-phone" aria-hidden="true">
          <span className="note-screen ph" style={{"--acc": accent}}>{src && <img src={src} alt="" loading="lazy" />}</span>
        </span>
      )}
    </span>
  );
}

function CardBody({n, i, lead}) {
  return (
    <>
      <span className="note-meta">{NOTE_META[n.slug]}</span>
      <span className="note-title">{n.title}</span>
      <span className="note-desc">{NOTE_DESC[n.slug]}</span>
    </>
  );
}

export default function NotesArchive() {
  const [filter, setFilter] = useState("all");
  const visible = DISPLAY.filter((n) => filter === "all" || NOTE_CAT[n.slug] === filter);
  const count = (f) => f === "all" ? DISPLAY.length : DISPLAY.filter((n) => NOTE_CAT[n.slug] === f).length;
  const [lead, ...rest] = visible;

  return (
    <>
      <div className="filters notes-filters" role="group" aria-label="Filter notes by category">
        {FILTERS.map(([id, label]) => (
          <button key={id} type="button" className={`filter-btn${filter === id ? " active" : ""}`}
            aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {label}<sup>{count(id)}</sup>
          </button>
        ))}
      </div>

      {lead && (
        <Link className="note-lead-card" href={`/notes/${lead.slug}`} style={{animationDelay: "0ms"}}>
          <Media accent={ACCENTS[0]} phone={false} src={`/notes/${lead.slug}.jpg`} />
          <span className="note-lead-body"><CardBody n={lead} i={0} lead /></span>
        </Link>
      )}

      <div className="notes-grid" key={filter}>
        {rest.map((n, i) => (
          <Link key={n.slug} className="note-card" href={`/notes/${n.slug}`} style={{animationDelay: `${i * 40}ms`}}>
            <Media accent={ACCENTS[(i + 1) % ACCENTS.length]} phone src={`/notes/${n.slug}.jpg`} />
            <CardBody n={n} i={i + 1} />
          </Link>
        ))}
      </div>
    </>
  );
}

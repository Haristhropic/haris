import Link from "next/link";
import {notFound} from "next/navigation";
import {getNotes, getSite} from "@/lib/server/content";
import Markdown from "@/components/site/Markdown";
import SmartImg from "@/components/site/SmartImg";

export const revalidate = 60;

export async function generateStaticParams() {
  const NOTES = await getNotes();
  return NOTES.map((n) => ({slug: n.slug}));
}

export async function generateMetadata({params}) {
  const {slug} = await params;
  const n = (await getNotes()).find((x) => x.slug === slug);
  return n ? {title: n.title} : {};
}

const ACCENTS = ["#b8a888", "#8a9a8e", "#c9b8a3", "#7d8b96", "#a98a68", "#98a48f"];

export default async function Article({params}) {
  const {slug} = await params;
  const [NOTES, site] = await Promise.all([getNotes(), getSite()]);
  const idx = NOTES.findIndex((x) => x.slug === slug);
  if (idx < 0) notFound();
  const n = NOTES[idx];
  const next = NOTES[(idx + 1) % NOTES.length];
  const tags = String(n.tags || "Field notes").split(" · ");
  const accent = ACCENTS[idx % ACCENTS.length];
  const nextAccent = ACCENTS[(idx + 1) % ACCENTS.length];
  const city = String(site.identity.location || "").split(",")[0];

  return (
    <article className="post">
      <header className="post-head">
        <Link className="post-back" href="/notes">← Field notes</Link>
        <p className="post-meta">
          <span>{n.meta}</span>
          {tags.map((t) => <span key={t} className="post-tag">{t}</span>)}
        </p>
        <h1 className="post-h1">{n.title}</h1>
        <p className="post-lead">{n.lead || n.desc}</p>
      </header>

      <figure className="post-cover ph" style={{"--acc": accent}} role="img" aria-label={`${n.title} — cover`}>
        <SmartImg src={n.image} seed={slug} w={1400} h={800} />
      </figure>

      {n.body?.trim() ? <Markdown text={n.body} /> : <div className="post-body"><p>{n.desc}</p></div>}

      <p className="post-signoff">— {site.identity.name}, {city}</p>

      <Link className="next-note" href={`/notes/${next.slug}`}>
        <span className="foot-media ph" style={{"--acc": nextAccent}}>
          <SmartImg src={next.image} seed={next.slug} w={400} h={250} loading="lazy" />
        </span>
        <span className="meta-s next-note-label">Next note</span>
        <span className="foot-title">{next.title}</span>
        <span className="foot-desc">{next.desc}</span>
        <span className="meta-s next-note-go">Read ↗</span>
      </Link>
    </article>
  );
}

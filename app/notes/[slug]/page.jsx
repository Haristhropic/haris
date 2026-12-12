import Link from "next/link";
import {notFound} from "next/navigation";
import {NOTES} from "@/lib/data";

export function generateStaticParams() {
  return NOTES.map((n) => ({slug: n.slug}));
}

export async function generateMetadata({params}) {
  const {slug} = await params;
  const n = NOTES.find((x) => x.slug === slug);
  return n ? {title: n.title} : {};
}

export default async function Article({params}) {
  const {slug} = await params;
  const idx = NOTES.findIndex((x) => x.slug === slug);
  if (idx < 0) notFound();
  const n = NOTES[idx];
  const next = NOTES[(idx + 1) % NOTES.length];
  return (
    <article className="post">
      <p className="post-meta meta-s">{n.meta && <>{n.meta}<br /></>}{n.tags}</p>
      <h1 className="post-h1">{n.title}</h1>
      <p className="post-lead">Notes from the work itself — the decision behind this project, what it cost, and what I would repeat next time.</p>
      <figure className="post-ph ph" style={{"--acc": ["#b8a888", "#8a9a8e", "#c9b8a3"][idx % 3]}} role="img" aria-label={n.title} />
      <div className="post-body">
        <p>This page is a layout placeholder for the article body. In the live site this is where the full notes article lives — decisions, trade-offs and lessons from the project, written from the work itself.</p>
        <h2>Start with the decision</h2>
        <p>Most digital problems are business problems in disguise. The work begins by naming the decision that needs to improve, then shaping the interface around it.</p>
        <ul>
          <li>What should the visitor notice first?</li>
          <li>What can safely disappear?</li>
          <li>What does the team need to run this every week?</li>
        </ul>
        <h2>What I would repeat</h2>
        <p>Move the content exactly as it is, then improve everything around it. Keep design and engineering in one conversation, and let the product carry the story.</p>
        <p><em>Placeholder body — replace with your own article text.</em></p>
      </div>
      <p className="post-tags meta-s">{n.tags}</p>
      <Link className="next-project" href={`/notes/${next.slug}`}>
        <span className="meta-s">Next note</span>
        <span className="next-name">{next.title} ↗</span>
      </Link>
    </article>
  );
}

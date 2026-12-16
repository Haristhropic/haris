import {existsSync} from "fs";
import path from "path";
import Link from "next/link";
import {notFound} from "next/navigation";
import {getNotes} from "@/lib/server/content";
import {CERT_CATEGORY_LABELS} from "@/lib/vocabulary";
import {issuerOf, yearOf, skillsOf} from "@/lib/certificates";
import Markdown from "./Markdown";
import SmartImg from "@/components/site/SmartImg";

export const revalidate = 60;

export async function generateStaticParams() {
  const certs = await getNotes();
  return certs.map((n) => ({slug: n.slug}));
}

export async function generateMetadata({params}) {
  const {slug} = await params;
  const n = (await getNotes()).find((x) => x.slug === slug);
  return n ? {title: `${n.title}: ${issuerOf(n.meta)}`} : {};
}

export default async function CertificateDetail({params}) {
  const {slug} = await params;
  const certs = await getNotes();
  const idx = certs.findIndex((x) => x.slug === slug);
  if (idx < 0) notFound();
  const n = certs[idx];
  const next = certs[(idx + 1) % certs.length];
  const skills = skillsOf(n.tags);
  const issuer = issuerOf(n.meta);
  const year = yearOf(n.meta);
  // Issuer/Year live in the header eyebrow; facts carry only what's not shown there.
  const facts = [
    ["Domain", CERT_CATEGORY_LABELS[n.cat] || n.cat],
  ].filter(([, v]) => v);
  const pdfHref = existsSync(path.join(process.cwd(), "public", "certs", `${n.slug}.pdf`)) ? `/certs/${n.slug}.pdf` : null;

  return (
    <article className="cert-detail">
      <header className="cert-detail-head">
        <Link className="cert-back" href="/notes">← All certificates</Link>
        {issuer && <p className="cert-detail-meta"><span>{issuer}</span>{year && <span>{year}</span>}</p>}
        <h1 className="cert-detail-h1">{n.title}</h1>
        <p className="cert-detail-lead">{n.lead || n.desc}</p>
      </header>

      <div className="cert-detail-grid">
        <div>
          <figure className="cert-detail-doc">
            <SmartImg src={n.image} seed={slug} w={800} h={520} alt={`${n.title} certificate`} />
          </figure>
          {pdfHref && <a className="cert-pdf-link" href={pdfHref} target="_blank" rel="noreferrer">Open certificate PDF ↗</a>}
        </div>
        <div>
          <dl className="cert-facts">
            {facts.map(([k, v]) => (
              <div className="cert-fact" key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
            {skills.length > 0 && (
              <div className="cert-fact"><dt>Skills</dt><dd className="cert-skills-static">{skills.map((s) => <span key={s} className="cert-chip">{s}</span>)}</dd></div>
            )}
          </dl>
        </div>
      </div>

      {n.body?.trim() ? <Markdown text={n.body} /> : n.lead && n.desc ? <div className="post-body"><p>{n.desc}</p></div> : null}

      <Link className="cert-next" href={`/notes/${next.slug}`}>
        <span className="meta-s">Next credential</span>
        <span className="cert-next-title">{next.title}</span>
        <span className="cert-next-desc">{next.desc}</span>
        <span className="cert-next-go">View ↗</span>
      </Link>
    </article>
  );
}

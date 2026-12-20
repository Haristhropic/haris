import Link from "next/link";
import {notFound} from "next/navigation";
import {getProjects} from "@/lib/server/content";
import Reveal from "@/components/site/Reveal";
import CaseIntro from "./CaseIntro";
import Shot from "./Shot";
import SmartImg from "@/components/site/SmartImg";
import FlightShot from "./FlightShot";
import NextFlightLink from "@/components/site/NextFlightLink";

export const revalidate = 60;

export async function generateStaticParams() {
  const WORK = await getProjects();
  return WORK.map((w) => ({slug: w.slug}));
}

export async function generateMetadata({params}) {
  const {slug} = await params;
  const w = (await getProjects()).find((x) => x.slug === slug);
  return w ? {title: `${w.title} — ${w.industry}`} : {};
}

export default async function CaseStudy({params}) {
  const {slug} = await params;
  const WORK = await getProjects();
  const idx = WORK.findIndex((x) => x.slug === slug);
  if (idx < 0) notFound();
  const w = WORK[idx];
  const next = WORK[(idx + 1) % WORK.length];
  const meta = [
    ["Client", w.title],
    ["Industry", w.industry],
    ["Year", w.year],
    ["Role", w.role],
    ["Platform", w.platform],
    ["Deliverables", w.deliverables],
    ["Website", w.website],
  ];
  const overview = w.overview;
  const story = w.story;
  const outcomes = w.outcomes;
  const labels = ["The challenge", "The approach", "The result"];

  return (
    <article className="case">
      <div className="case-grid">
        <CaseIntro>
          <h1 className="case-h1">{w.title}</h1>
          <p className="case-lead">{w.desc}</p>
          <p className="case-overview">{overview}</p>
          <dl className="case-meta">
            {meta.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </CaseIntro>
        <div className="case-shots">
          {w.shots.map((src, i) =>
            i === 0 ? (
              <FlightShot key={i} slug={w.slug} accent={w.accent} label={`${w.title} — screen 1`} src={src} />
            ) : (
              <Reveal key={i} y={30}>
                <Shot accent={w.accent} label={`${w.title} — screen ${i + 1}`} src={src} />
              </Reveal>
            ),
          )}
        </div>
      </div>

      {(w.slug === "montra" || w.slug === "safetylog") && (
        <section className="phones-section">
          <div className="phones-head">
            <span className="meta-s">On mobile</span>
            <span className="meta-s">{w.phones.length} screens</span>
          </div>
          <div className="phones">
            {w.phones.map((src, i) => (
              <Shot key={i} accent={w.accent} label={`${w.title} — mobile screen ${i + 1}`} className="phone" src={src} />
            ))}
          </div>
        </section>
      )}

      <Reveal as="section" className="case-story">
        {labels.map((label, i) => (
          <div key={label}>
            <h2 className="meta-t story-label">{label}</h2>
            <p>{story[i]}</p>
          </div>
        ))}
      </Reveal>

      <Reveal as="section" className="case-outcomes">
        <h2 className="meta-t story-label">Key outcomes</h2>
        <ul>
          {outcomes.map((o, i) => (
            <li key={o}><span className="outcome-num">{String(i + 1).padStart(2, "0")}</span><p>{o}</p></li>
          ))}
        </ul>
      </Reveal>

      <section className="next-band" data-section-theme="dark">
        <div className="next-band-top">
          <span className="meta-s next-band-meta">Next project</span>
          <span className="meta-s next-band-meta">{next.industry}<br />{next.year}</span>
        </div>
        <NextFlightLink className="next-band-main" slug={next.slug} aria-label={`Next project: ${next.title}`}>
          <span className="next-band-title">{next.title}</span>
          <span className="next-ph ph" data-flight="" style={{"--acc": next.accent}}><SmartImg src={next.shots[0]} seed={`${next.slug}-1`} w={732} h={470} /></span>
        </NextFlightLink>
        <div className="next-band-foot">
          <Link className="next-allwork" href="/work">All work ↗<small>{WORK.length} projects</small></Link>
        </div>
      </section>
    </article>
  );
}

import Link from "next/link";
import {notFound} from "next/navigation";
import {WORK} from "@/lib/data";
import Reveal from "@/components/Reveal";
import CaseIntro from "@/components/CaseIntro";
import Shot from "@/components/Shot";
import FlightShot from "@/components/FlightShot";
import NextFlightLink from "@/components/NextFlightLink";

export const dynamicParams = false;

export function generateStaticParams() {
  return WORK.map((w) => ({slug: w.slug}));
}

export async function generateMetadata({params}) {
  const {slug} = await params;
  const w = WORK.find((x) => x.slug === slug);
  return w ? {title: `${w.title} — ${w.industry}`} : {};
}

// Per-project facts measured from the original case pages (108 in-se passes
// verbatim-facts check against https://serhiirohachov.com/work/108-in-se/).
const OVERRIDES = {
  "108-in-se": {
    overview: "A bilingual website for a yoga and recovery studio in central Kyiv — group classes, an ice bath, an infrared sauna and beauty treatments. Rebuilt from a slow WordPress site into a fast static front end with the live class schedule pulled from the booking system, so visitors choose a class and book it without leaving the page.",
    industry: "Fitness / Wellness",
    role: "Headless Architecture, UX/UI Refinement, Front-End Development, Booking Integration, Technical SEO, Infrastructure & Deployment",
    platform: "Astro static site / headless WordPress / Wlaunch booking",
    deliverables: "Website, Platform, Performance & SEO",
    website: "108-in-se.com ↗",
    story: [
      "The studio's WordPress site was slow and hard to find in search, and every booking left the site for an external page. Classes, teachers and prices lived in the booking system and drifted out of date on the site — some teachers and services listed had already left the programme.",
      "The site was rebuilt as a static Astro front end in Ukrainian and English, keeping the studio's existing look and WordPress as the admin. Classes, teachers, prices and memberships are pulled from the Wlaunch booking system at build time, the schedule loads live in the browser, and the booking form opens in a window on the site. Old URLs redirect, and every page carries its own copy, structured data and FAQ.",
      "Visitors now see the real schedule and book without leaving the site, and the programme stays in sync with the booking system. All 109 pages pass the SEO checks, with Lighthouse scores of 93–99 for performance and 100 for SEO.",
    ],
    outcomes: [
      "Live schedule and on-site booking from Wlaunch",
      "Ukrainian and English versions of every page",
      "Structured data, hreflang and redirects from the old site",
      "Lighthouse 93–99 performance, 100 SEO",
    ],
    next: "sn-media",
  },
};
const NEXT_OVERRIDE = {"108-in-se": "sofa-store"};

function storyFor(w, ov) {
  if (ov?.story) return ov.story;
  return [
    `${w.desc} The starting point needed clearer structure, faster delivery and infrastructure that can grow with the product instead of being rebuilt every year.`,
    "Architecture, pipeline and interface stayed in one conversation from the first sketch to launch: structure first, then the build, then automated deploys with monitoring and rollback ready from day one.",
    "The result runs quietly in production: observable, patched on schedule and easy to extend, with a team that can ship changes without fear of breaking what already works.",
  ];
}
function outcomesFor(w, ov) {
  if (ov?.outcomes) return ov.outcomes;
  return [
    "Automated deploys with rollback in minutes",
    "Monitoring that catches problems before users do",
    "Hardened servers, patched and backed up on schedule",
    "Infrastructure the team can run and extend",
  ];
}

export default async function CaseStudy({params}) {
  const {slug} = await params;
  const idx = WORK.findIndex((x) => x.slug === slug);
  if (idx < 0) notFound();
  const w = WORK[idx];
  const ov = OVERRIDES[slug];
  const nextSlug = NEXT_OVERRIDE[slug] || WORK[(idx + 1) % WORK.length].slug;
  const next = WORK.find((x) => x.slug === nextSlug);
  const meta = [
    ["Client", w.title],
    ["Industry", ov?.industry || w.industry],
    ["Year", w.year],
    ["Role", ov?.role || w.role],
    ["Platform", ov?.platform || "Web"],
    ["Deliverables", ov?.deliverables || "Website, UX/UI Design"],
    ["Website", ov?.website || "— ↗"],
  ];
  const overview = ov?.overview || `${w.desc} The result is a system that keeps working after launch: observable, secured and simple to operate, with delivery pipelines the team trusts.`;
  const story = storyFor(w, ov);
  const outcomes = outcomesFor(w, ov);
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
          {[1, 2, 3, 4, 5, 6].map((n) =>
            n === 1 ? (
              <FlightShot key={n} slug={w.slug} accent={w.accent} label={`${w.title} — screen ${n}`} src={`/shots/${w.slug}-${n}.jpg`} />
            ) : (
              <Reveal key={n} y={30}>
                <Shot accent={w.accent} label={`${w.title} — screen ${n}`} src={`/shots/${w.slug}-${n}.jpg`} />
              </Reveal>
            ),
          )}
        </div>
      </div>

      <section className="phones-section">
        <div className="phones-head">
          <span className="meta-s">On mobile</span>
          <span className="meta-s">5 screens</span>
        </div>
        <div className="phones">
          {[1, 2, 3, 4, 5].map((n) => (
            <Shot key={n} accent={w.accent} label={`${w.title} — mobile screen ${n}`} className="phone" src={`/shots/${w.slug}-m${n}.jpg`} />
          ))}
        </div>
      </section>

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
          <span className="next-ph ph" data-flight="" style={{"--acc": next.accent}}><img src={`/shots/${next.slug}-1.jpg`} alt="" /></span>
        </NextFlightLink>
        <div className="next-band-foot">
          <Link className="next-allwork" href="/work">All work ↗<small>6 projects</small></Link>
        </div>
      </section>
    </article>
  );
}

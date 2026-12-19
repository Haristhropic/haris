import Link from "next/link";
import {getProjects, getSite} from "@/lib/server/content";
import HeroBio from "./HeroBio";
import SmartImg from "@/components/site/SmartImg";
import NextFlightLink from "@/components/site/NextFlightLink";

export const revalidate = 60;

export default async function Home() {
  const [projects, site] = await Promise.all([getProjects(), getSite()]);
  const featured = projects.filter((w) => !w.building).slice(0, 3);
  return (
    <>
      <section className="hero">
        <h1 className="hero-h">
          {site.hero.lines.map((line, i) => (
            <span className="mask" key={i}><b>{line}</b></span>
          ))}
        </h1>
        <HeroBio text={site.hero.bio} />
      </section>
      <section>
        <ul className="plist">
          {featured.map((w, i) => (
            <li key={w.slug}>
                <NextFlightLink className="prow" slug={w.slug} aria-label={`${w.title} — ${w.industry}, ${w.year}`} style={{"--project-accent": w.accent}}>
                  <span className="num">0{i + 1}</span>
                  <span className="ptitle-cell"><span className="ptitle">{w.title}</span><span className="pdesc"><span className="pdesc-inner">{w.desc}</span></span></span>
                  <span className="meta-stack"><span className="meta-t">{w.industry}</span><span className="meta-s">{w.role}</span></span>
                  <span className="pthumb ph" data-flight="" style={{"--acc": w.accent}}><SmartImg src={w.shots[0]} seed={`${w.slug}-1`} w={278} h={174} loading="lazy" /></span>
                </NextFlightLink>
            </li>
          ))}
        </ul>
        <Link className="view-all" href="/work"><span className="view-all-label">View all projects</span><span className="view-all-arrow" aria-hidden="true">↗</span></Link>
      </section>
    </>
  );
}

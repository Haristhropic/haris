import Link from "next/link";
import {FEATURED} from "@/lib/data";
import HeroBio from "@/components/HeroBio";

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1 className="hero-h">
          <span className="mask"><b>I help you turn</b></span>
          <span className="mask"><b>an idea into a</b></span>
          <span className="mask"><b>digital product</b></span>
          <span className="mask"><b>that works.</b></span>
        </h1>
        <HeroBio />
      </section>
      <section>
        <ul className="plist">
          {FEATURED.map((w, i) => (
            <li key={w.slug}>
                <Link className="prow" href={`/work/${w.slug}`} aria-label={`${w.title} — ${w.industry}, ${w.year}`} style={{"--project-accent": w.accent}}>
                  <span className="num">0{i + 1}</span>
                  <span className="ptitle-cell"><span className="ptitle">{w.title}</span><span className="pdesc">{w.desc}</span></span>
                  <span className="meta-stack"><span className="meta-t">{w.industry}</span><span className="meta-s">{w.role}</span></span>
                  <span className="pthumb ph" style={{"--acc": w.accent}} />
                </Link>
            </li>
          ))}
        </ul>
        <Link className="view-all" href="/work">View all projects ●</Link>
      </section>
    </>
  );
}

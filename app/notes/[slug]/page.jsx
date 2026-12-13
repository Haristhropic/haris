import Link from "next/link";
import {notFound} from "next/navigation";
import {NOTES} from "@/lib/data";
import {NOTE_META, NOTE_DESC} from "@/lib/notes-data";

export const dynamicParams = false;

export function generateStaticParams() {
  return NOTES.map((n) => ({slug: n.slug}));
}

export async function generateMetadata({params}) {
  const {slug} = await params;
  const n = NOTES.find((x) => x.slug === slug);
  return n ? {title: n.title} : {};
}

const ACCENTS = ["#b8a888", "#8a9a8e", "#c9b8a3", "#7d8b96", "#a98a68", "#98a48f"];
const TAGS = {
  "a-studio-that-shows-the-stage": ["Product", "Process", "Startups"],
};

// Article body for a-studio-that-shows-the-stage, restructured after the
// original (https://serhiirohachov.com/notes/a-studio-that-shows-the-stage/)
// with the text rewritten in our own words from the same facts.
function StudioBody() {
  return (
    <div className="post-body">
      <p>Seven a.m. is a product studio from Kyiv. They come up with, build, launch and grow their own digital products, and take on selected client projects. 7am.digital is the studio’s home — six products, the way they work, and pages where every claim can be checked.</p>
      <p>Studio websites usually sell a mood: big claims, glossy mock-ups, “we build the future”. This one goes the other way — a site you can trust because it tells you where each product actually is today, not where it hopes to be.</p>

      <figure className="post-figure">
        <span className="ph post-figure-img" style={{"--acc": "#8a9a8e"}} role="img" aria-label="Seven a.m. homepage" />
        <figcaption>One sentence about the studio, and three plain facts: where it is, what it does, and that it is open to investment.</figcaption>
      </figure>

      <h2>Six products, one honest format</h2>
      <p>The homepage is a list of products, each in the same format: the category, the name, a one-line promise, a short description — and then four plain fields:</p>
      <ul>
        <li><strong>Round</strong> — how much the product is raising, and what that money should achieve.</li>
        <li><strong>Stage</strong> — where it really is right now.</li>
        <li><strong>Platforms</strong> — what exists today, and what is only planned.</li>
        <li><strong>Markets, languages or model</strong> — whatever matters most for that product.</li>
      </ul>
      <p>The products themselves are very different: leru, a shared space for up to eight people; Mommy Refuel, care for mothers in the first year after birth; One More, party games for friends, couples and families; Seven A.M. Trading AI, still in closed beta. The format stays identical, so they can be compared honestly side by side.</p>

      <figure className="post-figure">
        <span className="ph post-figure-img" style={{"--acc": "#c9b8a3"}} role="img" aria-label="leru and Mommy Refuel product cards" />
        <figcaption>Every product gets the same card — and the same plain fields underneath.</figcaption>
      </figure>

      <h2>Writing the stage down, word for word</h2>
      <p>The “Stage” field is the heart of the page, and it is written without polish:</p>
      <ul>
        <li>leru — beta in TestFlight; App Store release after the public beta.</li>
        <li>One More — web live; iOS in TestFlight beta, waiting on an App Store appeal.</li>
        <li>Trading AI — invite-only closed beta, paper trading only, no real money involved.</li>
        <li>Aeris — v1.0 in production, iOS and macOS not yet released.</li>
      </ul>
      <p>It would be easy to hide the appeal, the closed beta or the missing apps. But an investor or partner will find out on the first call anyway. Saying it on the page saves everyone that call — and makes the parts that <em>are</em> live easier to believe.</p>

      <div className="post-pair">
        <figure><span className="ph post-pair-img" style={{"--acc": "#7d8b96"}} role="img" aria-label="One More and Trading AI status cards" /><figcaption>One More waits on an App Store appeal; Trading AI is paper trading only. The page says so.</figcaption></figure>
        <figure><span className="ph post-pair-img" style={{"--acc": "#a98a68"}} role="img" aria-label="Aeris and WiZMe status cards" /><figcaption>Aeris runs in production on the web and API; WiZMe is live in the App Store.</figcaption></figure>
      </div>

      <blockquote className="post-quote">Commercial figures on this site are scenarios, not forecasts, unless marked as measured.</blockquote>
      <p>That line sits on the investor page, and it is the rule for the whole site. Round targets are goals, clearly labelled as goals.</p>

      <h2>How the studio works, in three lines</h2>
      <p>Below the products, the way of working fits into three short blocks:</p>
      <ul>
        <li>One team — product, design, iOS, web, backend and AI in-house, no contractors.</li>
        <li>Shared infrastructure — products that need a server share deploys, monitoring and backups, so each launch costs less than the last.</li>
        <li>Launch, then measure — a live product and real users first, scale second.</li>
      </ul>
      <p>Those three lines explain why one small studio can run six products — and why the list above looks the way it does.</p>

      <h2>Two doors: investors and partners</h2>
      <p>The studio talks to two very different audiences, so each gets its own page.</p>
      <p>The investor page is about investing in Seven a.m. itself — the company behind every product — while each product also raises its own round on its own page. It lays out what the money is built on: one team, shared infrastructure, six products at different stages.</p>
      <figure className="post-figure">
        <span className="ph post-figure-img" style={{"--acc": "#98a48f"}} role="img" aria-label="Invest in Seven a.m. page" />
        <figcaption>The investor page: pre-seed, a SAFE, and a reply within two business days.</figcaption>
      </figure>
      <p>The partner page is for brands, studios and media: sponsorship, integrations, distribution, media, events and co-building. It promises a reply from a real person within two business days, a thirty-minute call, and a small pilot before anything bigger.</p>

      <h2>On the phone</h2>
      <p>On mobile, each product becomes a tall card — name, promise, the four fields and real app screens — so the whole portfolio reads in one scroll.</p>
      <div className="post-phones">
        <span className="ph post-phone" style={{"--acc": "#8a9a8e"}} role="img" aria-label="Mobile homepage" />
        <span className="ph post-phone" style={{"--acc": "#c9b8a3"}} role="img" aria-label="Mommy Refuel on mobile" />
        <span className="ph post-phone" style={{"--acc": "#7d8b96"}} role="img" aria-label="Trading AI on mobile" />
      </div>
      <p className="post-caption">The same honest card, one column wide.</p>

      <h2>What generalises</h2>
      <p>If you are showing work that is not finished, do not dress it up as finished. Pick a fixed format, write the stage down plainly, and label targets as targets. Credibility comes from the boring fields, not from the hero image.</p>
    </div>
  );
}

function GenericBody({slug}) {
  return (
    <div className="post-body">
      <p>This page is a layout placeholder for the article body. In the live site this is where the full note lives: the architecture decision, the pipeline behind it, and what production taught me about running it.</p>
      <h2>Start with the workload</h2>
      <p>Most infrastructure problems are product problems in disguise. The work begins by naming what the system actually has to carry, then shaping the stack around that load.</p>
      <ul>
        <li>What fails first when traffic doubles?</li>
        <li>What can run statically, cheaply, at the edge?</li>
        <li>What does the team need to operate this every week?</li>
      </ul>
      <figure className="post-figure">
        <span className="ph post-figure-img" role="img" aria-label="Article illustration"><img src={`/notes/${slug}-b.jpg`} alt="" loading="lazy" /></span>
        <figcaption>A figure from the project — architecture, pipeline, production.</figcaption>
      </figure>
      <h2>What I would repeat</h2>
      <p>Automate the boring parts first: deploys, backups, certificates and patching. Then spend the saved attention on the parts that actually break in production.</p>
      <p><em>Placeholder body — replace with your own article text.</em></p>
    </div>
  );
}

export default async function Article({params}) {
  const {slug} = await params;
  const idx = NOTES.findIndex((x) => x.slug === slug);
  if (idx < 0) notFound();
  const n = NOTES[idx];
  const next = NOTES[(idx + 1) % NOTES.length];
  const tags = TAGS[slug] || n.tags.split(" · ");
  const accent = ACCENTS[idx % ACCENTS.length];
  const nextAccent = ACCENTS[(idx + 1) % ACCENTS.length];
  const isStudio = slug === "a-studio-that-shows-the-stage";
  const lead = isStudio
    ? "Seven a.m. builds its own apps, and 7am.digital is where they live. Instead of polished promises, every product card says exactly where it is — TestFlight, App Store, closed beta — and what it would do with the next round."
    : NOTE_DESC[slug];

  return (
    <article className="post">
      <header className="post-head">
        <Link className="post-back" href="/notes">← Field notes</Link>
        <p className="post-meta">
          <span>{NOTE_META[slug]}</span>
          {tags.map((t) => <span key={t} className="post-tag">{t}</span>)}
        </p>
        <h1 className="post-h1">{n.title}</h1>
        <p className="post-lead">{lead}</p>
      </header>

      <figure className="post-cover ph" style={{"--acc": accent}} role="img" aria-label={`${n.title} — cover`}><img src={`/notes/${slug}.jpg`} alt="" /></figure>

      {isStudio ? <StudioBody /> : <GenericBody slug={slug} />}

      <p className="post-signoff">— Rahmad Haris, Sidoarjo</p>

      <Link className="next-note" href={`/notes/${next.slug}`}>
        <span className="foot-media ph" style={{"--acc": nextAccent}}><img src={`/notes/${next.slug}.jpg`} alt="" loading="lazy" /></span>
        <span className="meta-s next-note-label">Next note</span>
        <span className="foot-title">{next.title}</span>
        <span className="foot-desc">{NOTE_DESC[next.slug]}</span>
        <span className="meta-s next-note-go">Read ↗</span>
      </Link>
    </article>
  );
}

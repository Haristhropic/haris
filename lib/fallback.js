// Fallback content in final public shape, used when Neon is unreachable
// or empty. One home per entity (projects, notes); site-settings fallback
// lives in site-defaults.js. content.js applies these same defaults to DB
// rows with empty fields, so pages never carry fallback logic themselves.

// Static image slots keep working until an upload replaces them.
export const shotsFor = (slug) => [1, 2, 3, 4, 5, 6].map((n) => `/images/shots/${slug}-${n}.jpg`);
export const phonesFor = (slug) => [1, 2, 3, 4, 5].map((n) => `/images/shots/${slug}-m${n}.jpg`);

export const FALLBACK_PLATFORM = "Web";
export const FALLBACK_DELIVERABLES = "Website, UX/UI Design";
export const FALLBACK_WEBSITE = "— ↗";
export const FALLBACK_OUTCOMES = [
  "Automated deploys with rollback in minutes",
  "Monitoring that catches problems before users do",
  "Hardened servers, patched and backed up on schedule",
  "Infrastructure the team can run and extend",
];

export const fallbackOverview = (desc) =>
  `${desc} The result is a system that keeps working after launch: observable, secured and simple to operate, with delivery pipelines the team trusts.`;

export const fallbackStory = (desc) => [
  `${desc} The starting point needed clearer structure, faster delivery and infrastructure that can grow with the product instead of being rebuilt every year.`,
  "Architecture, pipeline and interface stayed in one conversation from the first sketch to launch: structure first, then the build, then automated deploys with monitoring and rollback ready from day one.",
  "The result runs quietly in production: observable, patched on schedule and easy to extend, with a team that can ship changes without fear of breaking what already works.",
];

// slug, title, description, contribution/role, year, industry, accent
const LAUNCHED = [
  ["108-in-se", "108 in-se", "Static front end rebuilt for a yoga and recovery studio, with the live class schedule pulled from the booking system at build time so the page loads fast and never drifts out of date.", "Headless Architecture · CI/CD", "2026", "Wellness Studio Website", "#7d8b74"],
  ["sofa-store", "Sofa Store", "Vintage furniture showroom with a fast static catalogue, tuned image delivery and enquiry forms routed to monitored endpoints.", "Web Performance · Infrastructure", "2026", "Furniture Showroom", "#a98a68"],
  ["entrevue", "Entrevue", "High-volume editorial platform publishing around the clock, with server rendering, caching layers and monitoring across the publishing pipeline.", "Platform Architecture · Observability", "2026", "Editorial Media Platform", "#141414"],
];
const BUILDING = [
  ["closer-connection", "Closer Connection", "Members app for an underground club with guest lists and ticketing, backed by secured APIs and staged TestFlight rollouts.", "iOS · API Security", "2026", "iOS App", "#2e2e2e"],
  ["nota-club", "Nota Club", "Music portal gathering artists and releases in one editorial space, built on services with automated content pipelines.", "Full-Stack · Automation", "2026", "Music Platform", "#4a4a52"],
  ["oleg-semak", "Oleg Semak", "Personal editorial site shaped around image and restraint, on hardened static infrastructure with privacy-friendly analytics.", "Static Hosting · Security", "2026", "Personal / Editorial", "#9b9488"],
];
const CATS = {
  "108-in-se": "websites", "sofa-store": "stores", "entrevue": "platforms",
  "closer-connection": "apps", "nota-club": "platforms", "oleg-semak": "personal",
};

function fallbackProject([slug, title, desc, role, year, industry, accent], building, index) {
  return {
    slug, title, desc, role, year, industry, accent,
    cat: CATS[slug] || "websites", building, index,
    overview: fallbackOverview(desc), platform: FALLBACK_PLATFORM,
    deliverables: FALLBACK_DELIVERABLES, website: FALLBACK_WEBSITE,
    story: fallbackStory(desc), outcomes: FALLBACK_OUTCOMES,
    shots: shotsFor(slug), phones: phonesFor(slug),
  };
}

export const FALLBACK_PROJECTS = [
  ...LAUNCHED.map((w, i) => fallbackProject(w, false, i + 1)),
  ...BUILDING.map((w, i) => fallbackProject(w, true, LAUNCHED.length + i + 1)),
];

export const FALLBACK_NOTES = [
  {
    slug: "a-kindergarten-before-the-photo-shoot",
    title: "A kindergarten, before the photo shoot",
    meta: "28 November 2026 · 5 min read",
    desc: "Pershyi Klas needed a website before it had a single photograph, so the site itself had to introduce the place, room by room, with layouts that still load fast.",
    lead: "Pershyi Klas needed a website before it had a single photograph, so the site itself had to introduce the place, room by room, with layouts that still load fast.",
    cat: "websites", tags: "Field notes", body: "",
    image: "/images/notes/a-kindergarten-before-the-photo-shoot.jpg",
  },
  {
    slug: "dont-fight-the-clothes",
    title: "Don't fight the clothes",
    meta: "20 October 2026 · 2 min read",
    desc: "Fashion imagery rarely survives a rigid grid, and heavy originals kill load times. The layout steps back, and the images ship compressed from cache.",
    lead: "Fashion imagery rarely survives a rigid grid, and heavy originals kill load times. The layout steps back, and the images ship compressed from cache.",
    cat: "stores", tags: "Field notes", body: "",
    image: "/images/notes/dont-fight-the-clothes.jpg",
  },
  {
    slug: "one-newsroom-two-surfaces",
    title: "One newsroom, two surfaces",
    meta: "21 September 2026 · 2 min read",
    desc: "One newsroom, two surfaces. The same stories power a website and a native app, served by one API and published through a single pipeline.",
    lead: "One newsroom, two surfaces. The same stories power a website and a native app, served by one API and published through a single pipeline.",
    cat: "platforms", tags: "Field notes", body: "",
    image: "/images/notes/one-newsroom-two-surfaces.jpg",
  },
];

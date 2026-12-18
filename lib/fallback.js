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
  ["skomda-website", "SKOMDA Website", "Official website and CMS for SMK Telkom Sidoarjo, a vocational school with SIJA and TJAT majors. I handle the DevOps side: a single VPS behind Cloudflare Tunnel, Docker blue/green releases, CI/CD, Nginx edge and shared Redis.", "DevOps · VPS, Docker, CI/CD, Nginx, Redis", "2026", "School Website", "#0b5fa5"],
  ["stripsnap", "StripSnap", "Web photobooth for events: guests open one link on their own phone, pick a layout, shoot or upload photos, decorate the strip, and save it. No install, no queue, no account.", "Full-Stack Developer", "2026", "Photo Booth Web App", "#FF3D8B"],
];
const BUILDING = [
  ["closer-connection", "Closer Connection", "Members app for an underground club with guest lists and ticketing, backed by secured APIs and staged TestFlight rollouts.", "iOS · API Security", "2026", "iOS App", "#2e2e2e"],
  ["nota-club", "Nota Club", "Music portal gathering artists and releases in one editorial space, built on services with automated content pipelines.", "Full-Stack · Automation", "2026", "Music Platform", "#4a4a52"],
  ["oleg-semak", "Oleg Semak", "Personal editorial site shaped around image and restraint, on hardened static infrastructure with privacy-friendly analytics.", "Static Hosting · Security", "2026", "Personal / Editorial", "#9b9488"],
];
const CATS = {
  "108-in-se": "websites", "sofa-store": "stores", "entrevue": "platforms",
  "closer-connection": "apps", "nota-club": "platforms", "oleg-semak": "personal",
  "skomda-website": "websites",
  "stripsnap": "websites",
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

// Real certificates from the certificate/ folder (rendered first pages in
// public/images/notes/, originals in public/certs/). Field mapping
// (Phase 1, notes table reused): meta is "Issuer · Year", tags are skills.
export const FALLBACK_NOTES = [
  {
    slug: "data-literacy",
    title: "Data Literacy",
    meta: "IBM SkillsBuild · 2026",
    desc: "IBM SkillsBuild digital badge for data literacy fundamentals, verifiable on Credly.",
    lead: "A digital badge from IBM SkillsBuild for data literacy.",
    cat: "course", tags: "Data Literacy · Data Analysis",
    body: "Issued to Rahmad Haris Abdillah by IBM SkillsBuild on 18 December 2026.\n\nVerify: https://www.credly.com/go/Z7Q7oUdo",
    image: "/images/notes/data-literacy.jpg",
  },
  {
    slug: "sensemaking-with-data",
    title: "Sensemaking with Data",
    meta: "IBM SkillsBuild · 2026",
    desc: "Making sense of data completed through IBM SkillsBuild, recorded in Adobe Learning Manager.",
    lead: "A completion certificate from IBM SkillsBuild for making sense of data.",
    cat: "course", tags: "Data Analysis · Sensemaking",
    body: "This certificate is presented to Rahmad Haris Abdillah for the completion of Sensemaking with Data (ALM-COURSE_4065069), according to the Adobe Learning Manager system of record.\n\nCompletion date: 18 Dec 2026 (GMT). Learning hours: 2 hrs.",
    image: "/images/notes/sensemaking-with-data.jpg",
  },
  {
    slug: "exploring-data",
    title: "Exploring Data",
    meta: "IBM SkillsBuild · 2026",
    desc: "Data exploration fundamentals completed through IBM SkillsBuild, recorded in Adobe Learning Manager.",
    lead: "A completion certificate from IBM SkillsBuild for exploring and understanding data.",
    cat: "course", tags: "Data Exploration · Data Analysis",
    body: "This certificate is presented to Rahmad Haris Abdillah for the completion of Exploring Data (ALM-COURSE_3825246), according to the Adobe Learning Manager system of record.\n\nCompletion date: 17 Dec 2026 (GMT). Learning hours: 1 hr 25 mins.",
    image: "/images/notes/exploring-data.jpg",
  },
  {
    slug: "google-cloud-compute-basics",
    title: "The Basics of Google Cloud Compute",
    meta: "Google Cloud · 2026",
    desc: "Introductory Google Cloud skill badge covering the fundamentals of Google Cloud Compute in the Infrastructure Modernization track.",
    lead: "An introductory skill badge from Google Cloud on the basics of Cloud Compute.",
    cat: "course", tags: "Google Cloud · Compute Engine · Infrastructure",
    body: "An introductory skill badge from Google Cloud for completing The Basics of Google Cloud Compute, part of the Infrastructure Modernization learning track.",
    image: "/images/notes/google-cloud-compute-basics.jpg",
  },
  {
    slug: "learn-the-art-of-prompting",
    title: "Learn the Art of Prompting",
    meta: "IBM SkillsBuild · 2026",
    desc: "Prompt engineering fundamentals completed through IBM SkillsBuild, recorded in Adobe Learning Manager.",
    lead: "A completion certificate from IBM SkillsBuild for learning how to write effective prompts.",
    cat: "course", tags: "Prompt Engineering · Generative AI",
    body: "This certificate is presented to Rahmad Haris Abdillah for the completion of Learn the Art of Prompting (ALM-COURSE_4067594), according to the Adobe Learning Manager system of record.\n\nCompletion date: 16 Dec 2026 (GMT). Learning hours: 1 hr 23 mins.",
    image: "/images/notes/learn-the-art-of-prompting.jpg",
  },
  {
    slug: "introduction-to-cybersecurity-awareness",
    title: "Introduction to Cybersecurity Awareness",
    meta: "HP LIFE · 2026",
    desc: "Common cybersecurity threats and the basic habits that keep online data and information secure.",
    lead: "An HP LIFE online course on common threats and everyday ways to keep data secure.",
    cat: "course", tags: "Cybersecurity · Threat Awareness · Data Security",
    body: "By completing this course, Rahmad Haris Abdillah learned about common cybersecurity threats and discovered basic ways to keep online data and information more secure.\n\nCertificate serial number: 9d55f846-ce0b-4038-9d8b-a3a001343aff. Presented 16 December 2026 by the HP Foundation.",
    image: "/images/notes/introduction-to-cybersecurity-awareness.jpg",
  },
  {
    slug: "ai-for-beginners",
    title: "AI for Beginners",
    meta: "HP LIFE · 2026",
    desc: "Basic AI concepts, why data matters to AI, business applications, and the ethical implications of the technology.",
    lead: "An HP LIFE online course on how AI works, where it is used, and why ethics matter.",
    cat: "course", tags: "Artificial Intelligence · Data · AI Ethics",
    body: "By completing this course, the student gained a basic understanding of the impact of artificial intelligence on the technological landscape, key AI concepts and applications, and insight into its ethical implications.\n\nCertificate serial number: 6ceb1f4b-3e9f-4d96-9cf3-c9f8b6c28206. Presented 15 December 2026 by the HP Foundation.",
    image: "/images/notes/ai-for-beginners.jpg",
  },
  {
    slug: "incident-response-webinar",
    title: "18-Hour Incident Response Webinar",
    meta: "Merdeka Siber · 2026",
    desc: "Participant in the Merdeka Siber sharing session on stopping lateral movement and securing assets.",
    lead: "A sharing session on incident response, led by penetration tester Sanjaya Muhammad Faishal.",
    cat: "course", tags: "Incident Response · Lateral Movement",
    body: "Certificate of appreciation for being a participant in the sharing session \"Webinar: 18-Hour Incident Response: To Stop Lateral Movement & Secure Assets\", issued 13 December 2026.\n\nCertificate ID: MS-WBNR1202-2026-086, signed by Ira Damayanti, Coordinator of Merdeka Siber.",
    image: "/images/notes/incident-response-webinar.jpg",
  },
  {
    slug: "hour-of-ai",
    title: "Hour of AI: AI Ninja Activity",
    meta: "CodeYogi · Hour of AI",
    desc: "Completed the AI Ninja activity in the Hour of AI program, demonstrating an understanding of artificial intelligence.",
    lead: "A certificate of completion from CodeYogi for the Hour of AI AI Ninja Activity.",
    cat: "course", tags: "Artificial Intelligence",
    body: "For successful completion of the AI Ninja Activity in the Hour of AI program, demonstrating an understanding of artificial intelligence.",
    image: "/images/notes/hour-of-ai.jpg",
  },
  {
    slug: "belajar-linux-dari-nol",
    title: "Belajar Linux dari Nol",
    meta: "ID-Networkers · 2026",
    desc: "Linux fundamentals from zero through ID-Networkers: material, quizzes, assignments and labs, certificate LIDN-4548071077.",
    lead: "A completion certificate from ID-Networkers for learning Linux from the ground up.",
    cat: "course", tags: "Linux · Command Line · Labs",
    body: "Awarded for successfully completing all material, quizzes, assignments and labs in the Belajar Linux dari Nol course at ID-Networkers.\n\nCertificate number LIDN-4548071077, issued 20 October 2026. Verification is printed on the certificate itself.",
    image: "/images/notes/belajar-linux-dari-nol.jpg",
  },
  {
    slug: "exploraiton-batch-6",
    title: "ExplorAIton Batch 6 Participant",
    meta: "Garuda Spark Innovation Hub · 2026",
    desc: "Participant in the 48-hour mini hackathon turning ideas into digital work with AI, 12-13 October 2026.",
    lead: "A 48-hour hackathon run by Garuda Spark Innovation Hub with Komdigi and Ngalup.co.",
    cat: "competition", tags: "AI · Hackathon · Prototyping",
    body: "Participant certificate for the mini hackathon to turn ideas into digital work using AI within 48 hours, held 12-13 October 2026.\n\nOrganized by Garuda Spark Innovation Hub (Komdigi) with Ngalup.co, community partners Jagoan Hosting, Maspion IT and Dispendik Surabaya.",
    image: "/images/notes/exploraiton-batch-6.jpg",
  },
  {
    slug: "jhic-2026-web-development",
    title: "Jagoan Hosting Innovation Competition 2026",
    meta: "Jagoan Hosting · 2026",
    desc: "Participant in the Web Development branch of the Jagoan Hosting Innovation Competition (JHIC) 2026.",
    lead: "A participant certificate from Jagoan Hosting's innovation competition, web development track.",
    cat: "competition", tags: "Web Development · Competition",
    body: "Awarded as a participant (Peserta) in the Jagoan Hosting Innovation Competition (JHIC) 2026, Web Development branch.\n\nSupported by Komdigi and Garuda Spark, certificate period 12 September 2026 to 31 March 2027.",
    image: "/images/notes/jhic-2026-web-development.jpg",
  },
  {
    slug: "meta4sec-3-0-ctf",
    title: "Meta4Sec 3.0 CTF Participant",
    meta: "Meta4sec & Redlimit · 2026",
    desc: "Participant in the Meta4Sec 3.0 capture-the-flag competition held by Meta4sec and Redlimit in Jakarta.",
    lead: "A participant certificate from the Meta4Sec 3.0 CTF, Jakarta, 28 August 2026.",
    cat: "competition", tags: "CTF · Cybersecurity",
    body: "Certificate 01/COC3.0/AK/08/236 for participation in the \"CTF Meta4sec 3.0\" competition organized by Meta4sec and Redlimit, Jakarta, 28 August 2026.\n\nSigned by Dr. A. Yuswanto, M.T., Chairman of Redlimit Academy.",
    image: "/images/notes/meta4sec-3-0-ctf.jpg",
  },
  {
    slug: "polri-ctf-kapolri-cup-2026",
    title: "Polri CTF Kapolri Cup 2026 Participant",
    meta: "Kapolri Cup 2026 · 2026",
    desc: "Participant in the Polri CTF at the Esports Kapolri Cup 2026, held 8-9 August 2026.",
    lead: "A participant certificate from the Polri CTF competition at Kapolri Cup 2026.",
    cat: "competition", tags: "CTF · Cybersecurity",
    body: "Awarded for participation as a Peserta in the Polri CTF held as part of the Esports Kapolri Cup 2026 on 8-9 August 2026.",
    image: "/images/notes/polri-ctf-kapolri-cup-2026.jpg",
  },
  {
    slug: "pengantar-mindset-digital",
    title: "Pengantar Mindset Digital 1",
    meta: "Komdigi · 2026",
    desc: "Two-hour micro-skill training on digital mindset from the Digital Talent Scholarship 2026 program.",
    lead: "A micro-skill training certificate from Pusat Pengembangan Literasi Digital, Komdigi.",
    cat: "course", tags: "Digital Mindset · Micro Skill",
    body: "Certificate 2299815850-27019/MS/BLSDM.Komdigi/2026 for completing the training \"Pengantar Mindset Digital 1: Mengubah Masa Depan Anda Dengan Pola Pikir Digital\" in the Digital Talent Scholarship 2026 program.\n\nIssued in Jakarta, 31 July 2026, by the Head of BPSDM Komdigi.",
    image: "/images/notes/pengantar-mindset-digital.jpg",
  },
  {
    slug: "telkom-digiup-cyber-security-officer",
    title: "Cyber Security Officer (Telkom DigiUp 2025)",
    meta: "Telkom DigiUp · 2025",
    desc: "Completed the Cyber Security Officer training program in Telkom DigiUp 2025, graded Certified.",
    lead: "A certified completion of the Cyber Security Officer program in the Telkom DigiUp 2025 certification program.",
    cat: "certification", tags: "Cybersecurity · Security Operations",
    body: "Completed the training program for Cyber Security Officer in the Certification Program Telkom DigiUp 2025, with grade: Certified, after fulfilling all the learning requirements that had been set.\n\nCertificate code D2501264, dated 22 December 2025.",
    image: "/images/notes/telkom-digiup-cyber-security-officer.jpg",
  },
  {
    slug: "inforvation-uiux-2025",
    title: "INFORVATION UI/UX Competition Participant",
    meta: "Telkom University Jakarta · 2025",
    desc: "Participant in the INFORVATION UI/UX competition held by Telkom University Jakarta, 13-14 September 2025.",
    lead: "A participation award from the INFORVATION event at Telkom University Jakarta.",
    cat: "competition", tags: "UI/UX Design · Competition",
    body: "Awarded as a participant (Peserta Lomba UI/UX) in the INFORVATION event held 13-14 September 2025 by Telkom University Jakarta.",
    image: "/images/notes/inforvation-uiux-2025.jpg",
  },
  {
    slug: "hsbpc-2025-semifinalist",
    title: "HSBPC 2025 Semifinalist",
    meta: "Ganesha Business Management Festival · 2025",
    desc: "Semifinalist in the 2025 High School Business Plan Competition with the theme Creative Business for a Better Tomorrow, presented 31 May 2025.",
    lead: "A semifinalist certificate from the Ganesha Business Management Festival's business plan competition.",
    cat: "competition", tags: "Business Plan · Innovation",
    body: "Presented in recognition of participation during the Ganesha Business Management Festival 2025 High School Business Plan Competition, theme \"Creative Business for a Better Tomorrow by Bridging Gaps with Innovative Ideas\", on 31 May 2025.",
    image: "/images/notes/hsbpc-2025-semifinalist.jpg",
  },
  {
    slug: "certified-english-expert",
    title: "Certified English Expert (CEE)",
    meta: "Karya Inspirasi Indonesia · 2024",
    desc: "Certified English Expert after the Intensive English Training Program, issued November 2024.",
    lead: "A Certificate of Achievement from Karya Inspirasi Indonesia's Intensive English Training Program.",
    cat: "certification", tags: "English Fluency · Communication",
    body: "Granted for exceptional achievement in Karya Inspirasi Indonesia's Intensive English Training Program, indicating fluency in English with complex understanding and the competency to teach others the English language.\n\nReg number 3124/KII/EC/CEE/XI/2024, issued in November 2024.",
    image: "/images/notes/certified-english-expert.jpg",
  },
];

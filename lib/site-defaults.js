// Default site copy. Used when the database has no row yet, when it is
// unreachable (builds without env), and to fill any field the admin has not
// touched. The admin's saved settings are deep-merged over this object.
export const DEFAULT_SITE = {
  identity: {
    name: "Rahmad Haris",
    role: "Cloud & DevOps Engineer — infrastructure, security and web programming",
    email: "hrisscloud@gmail.com",
    linkedin: "https://www.linkedin.com/in/rahmad-haris-958142384/",
    linkedinLabel: "/in/rahmad-haris-958142384",
    location: "Sidoarjo, Indonesia",
    availability: "Working worldwide",
    menuMeta: "Sidoarjo, Indonesia — Available worldwide",
  },
  hero: {
    lines: ["I build cloud", "systems that stay", "fast, secure", "and online."],
    bio: "I design and run the infrastructure behind websites, stores, platforms and apps. Cloud architecture, CI/CD, containers and security work as one system, so launches stay fast, observable and online.",
  },
  about: {
    headline: "Cloud and DevOps engineer building secure infrastructure for the modern web.",
    paragraphs: [
      "I am a cloud and DevOps engineer based in Sidoarjo, Indonesia. I design scalable architectures, automate deployments, and look after the security of the systems behind websites, stores and platforms.",
      "The work starts where the code ends: pipelines that ship safely, containers that run the same everywhere, servers that get patched on schedule, and monitoring that tells you something is wrong before your users do. I am open to internship and full-time roles in cloud, DevOps and security.",
    ],
    locationLine2: "Working worldwide",
    outcomes: ["Cloud architecture on AWS", "CI/CD pipelines and automation", "Containers and orchestration with Docker", "Infrastructure as Code with Terraform", "Linux servers and networking", "Monitoring with Grafana and Uptime Kuma", "Security and SIEM operations with Wazuh"],
    clients: ["Safetylog Website", "AWS Infrastructure", "SKOMDA Website", "Uptime Kuma API monitoring", "Entrevue newsroom platform", "777 Pets store", "Pur Black commerce", "SN Media platform"],
  },
  contact: {
    intro: "Tell me where the business is now, where it needs to go and what is getting in the way.",
    statement: "Have an infrastructure problem? Tell me what you’re running and where it hurts. I’ll tell you how I’d approach it.",
    topics: ["Website", "E-commerce", "Platform", "Product direction", "Other"],
    budgets: ["Under $5k", "$5k–$10k", "$10k–$25k", "$25k+", "Not sure yet"],
  },
  footer: {
    cta: "Have an idea\nworth building?",
    note: "Tell me what you’re trying to run.\nI’ll tell you how I’d approach it.",
    copyright: "© 2026 RAHMAD HARIS",
  },
  cv: {
    format: "PDF · 1 page",
    size: "482 KB",
    language: "English",
    updated: "2026",
    summary: "Cloud & DevOps Engineer passionate about scalable cloud architectures and infrastructure security. Specialized in containerization, automated deployments, and monitoring for high-availability systems.",
  },
};

export const NOTE_CATEGORIES = ["websites", "stores", "platforms", "personal", "apps"];
export const PROJECT_STATUSES = ["launched", "building"];

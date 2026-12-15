# Rahmad Haris — Portfolio

Personal portfolio of **Rahmad Haris**, Cloud & DevOps Engineer based in
Sidoarjo, Indonesia. Live at <https://www.harisabdil.web.id>.

## Highlights

- **Work archive** with category filters, a cursor-following hover preview,
  and a shared-element transition from the preview image into each case
  study's hero shot.
- **Case studies** with sticky intro column, shot galleries, phone screens,
  outcomes, and a next-project band.
- **Field notes** — long-form articles with category filtering.
- **Contact form** that delivers messages into a database-backed inbox.
- **Admin dashboard** (`/admin`, password-gated, separate shell) for managing
  messages, projects, notes, media, CV, and site settings.
- Pixel walking loader, fullscreen dialog menu, interactive 3D clouds in
  the footer, and a fully responsive layout from phone to desktop.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router), React 19 |
| Motion | GSAP + ScrollTrigger, Lenis smooth scrolling |
| Content | Neon Postgres (server-rendered, ISR + on-demand revalidation) |
| Media | Cloudinary (AVIF originals, WebP delivery) |
| Deployment | Vercel (GitHub Actions CI: tests + production build) |
| Typography | Helvetica Neue system stack — no webfonts |

## Structure

- `app/(site)/` — public routes: `/`, `/work`, `/work/[slug]`, `/notes`,
  `/notes/[slug]`, `/about`, `/contact`
- `app/admin/` — separate admin shell (inbox + content editors)
- `components/site/`, `components/admin/` — UI for each shell
- `lib/server/` — database access and content layer
- `lib/client/flight.js` — shared-element cover-to-hero transition
- `app/styles/` — plain CSS design system (base, chrome, home, work, notes, pages)
- `tests/` — node:test suites (vocabulary, media, validation, flight geometry)
- `scripts/` — media migration and utility scripts

## Local development

```bash
npm install
npm run dev       # development server
npm test          # unit tests
npm run build     # production build
npm run start     # serve the production build
```

Create `.env.local` with the credentials for your deployment:

```
DATABASE_URL=...                      # Neon Postgres connection string
ADMIN_PASSWORD=...                    # shared admin password
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=... # media uploads are unsigned-preset based
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=...
```

## Deployment

Pushing to `main` triggers GitHub Actions (install, test, build) and a
Vercel production deployment served from the custom domain
<https://www.harisabdil.web.id>.

# Next.js clone — serhiirohachov.com

Porting dari clone vanilla (`../clone/`) ke stack yang terobservasi di situs aslinya
(identifikasi via REA `analyze_web_bundle` + export script, dan probe runtime agent-browser):

| Asli (terobservasi) | Versi | Di sini |
|---|---|---|
| Next.js (App Router, `window.next.version`) | 15.5.20 | `next@15.5.20` |
| React / ReactDOM (dari `__REACT_DEVTOOLS_GLOBAL_HOOK__`) | 19.2.0-canary-0bdb9206-20250818 | sama persis (perlu `.npmrc` `legacy-peer-deps=true`) |
| GSAP (`window.gsapVersions`, `_gsap`) | 3.15.0 | `gsap@3.15.0` |
| ScrollTrigger (chunk 931) | — | `gsap/ScrollTrigger` |
| Lenis (`window.lenisVersion`, class `lenis` di `<html>`) | 1.3.26 | `lenis@1.3.26`, `lenis/react` `ReactLenis` |
| Integrasi Lenis×GSAP (dari bundle: `ReactLenis{autoRaf:false, duration:1.1, lerp:0.1, touchMultiplier:1.5}` + `gsap.ticker` + `lagSmoothing(0)`) | — | `components/SmoothScroll.jsx` |
| Font | kustom "sans" + Instrument Serif | Semua tipografi memakai stack **Helvetica Neue** (system font, tanpa webfont) |
| Manual scroll restoration per-route (dari bundle) | — | di `SmoothScroll.jsx` |
| Intro scroll-lock (`body overflow:hidden` lalu dilepas) | — | `SmoothScroll.jsx` (900ms) |
| View transitions (`experimental.viewTransition`, `--duration-page:1050ms` di situs asli) | — | aktif di `next.config.mjs`, durasi CSS 0.55s |

Modern Web Guidance yang dipakai: native `<dialog>` untuk menu fullscreen,
scroll-entry reveal dengan transform/opacity + `prefers-reduced-motion`, dan view-transition
dengan fallback graceful (reduced motion menonaktifkan animasi transisi).

## Struktur
- `app/` — App Router: `/`, `/work`, `/work/[slug]` (35, SSG), `/notes`, `/notes/[slug]` (20, SSG), `/about`, `/partner`, `/contact`, `not-found`
- `components/` — SmoothScroll (Lenis+GSAP), Header (dialog menu + jam Kyiv), Reveal (ScrollTrigger), Snake, Footer, Shot, PartnerForm, ContactForm
- `lib/data.js` — data 35 project + 20 notes
- `app/globals.css` — design tokens & layout (dari clone vanilla, terverifikasi)

## Deviasi yang disengaja
- Semua tipografi memakai **Helvetica Neue** (system stack) sesuai permintaan — webfont Inter/Instrument Serif sudah dicabut.
- Gambar project adalah placeholder gradien CSS, bukan aset asli.
- Body artikel Notes masih placeholder (layout lengkap).
- Form belum terhubung backend (demo sukses-state saja).
- Sharp (image optimization bawaan Next) tidak diaktifkan install-script-nya; tidak dipakai karena tidak ada `next/image`.

## Jalankan
```
npm install   # .npmrc sudah legacy-peer-deps=true untuk React canary
npm run dev   # atau: npm run build && npm run start
```

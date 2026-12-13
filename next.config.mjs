import {PHASE_DEVELOPMENT_SERVER} from "next/constants.js";

/** @type {(phase: string) => import('next').NextConfig} */
const nextConfig = (phase) => {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;
  return {
    reactStrictMode: true,
    outputFileTracingRoot: process.cwd(),
    // Separate build output for dev vs production so `next dev` and `next build`
    // never share (and corrupt) the same .next manifest/cache.
    distDir: isDev ? ".next-dev" : ".next",
    // viewTransition breaks dynamic [slug] routes in dev (500s) — enable for production only.
    experimental: {viewTransition: !isDev},
    async headers() {
      return [
        {
          source: "/:path*",
          headers: [
            {key: "X-Content-Type-Options", value: "nosniff"},
            {key: "Referrer-Policy", value: "strict-origin-when-cross-origin"},
            {key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()"},
          ],
        },
      ];
    },
  };
};

export default nextConfig;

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
    // Root view transition crossfades other navigations; during a
    // shared-element flight it is suppressed via html.flight-pending
    // (see chrome.css + lib/client/flight.js) so the clone is never
    // hidden under snapshots mid-tween. Dev disables it (breaks [slug]).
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

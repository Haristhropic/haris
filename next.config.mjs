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
    // No experimental viewTransition: the root crossfade (.55s snapshots)
    // hides the live DOM — including the flight clone — mid-tween, which
    // made the shared-element flight appear to jump. The flight itself is
    // the page transition, like the reference site. (Option B; tried the
    // suppress-only-during-flight variant in 99ff8ea, user chose total.)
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

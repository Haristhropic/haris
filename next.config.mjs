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
    // the page transition.
    async headers() {
      return [
        {
          source: "/:path*",
          headers: [
            {key: "X-Content-Type-Options", value: "nosniff"},
            {key: "Referrer-Policy", value: "strict-origin-when-cross-origin"},
            {key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()"},
            {key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains"},
          ],
        },
        {
          // Admin is never framed (clickjacking) — frame-ancestors only, so
          // no script/style restrictions that could break the editor.
          source: "/admin/:path*",
          headers: [
            {key: "X-Content-Type-Options", value: "nosniff"},
            {key: "X-Frame-Options", value: "DENY"},
            {key: "Content-Security-Policy", value: "frame-ancestors 'none'"},
          ],
        },
      ];
    },
  };
};

export default nextConfig;

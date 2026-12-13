"use client";
// Next-project link: captures the cover ([data-flight] descendant) for the
// shared-element flight, then lets Next.js navigate normally.
import Link from "next/link";
import {captureFlight} from "@/lib/flight";

export default function NextFlightLink({slug, children, ...props}) {
  return (
    <Link
      {...props}
      href={`/work/${slug}`}
      onClick={(e) => {
        const el = e.currentTarget.querySelector("[data-flight]");
        if (el) captureFlight(slug, el);
      }}
    >
      {children}
    </Link>
  );
}

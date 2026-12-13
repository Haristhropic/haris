"use client";
// Next-project link: captures the cover ([data-flight] descendant) for the
// shared-element flight, then lets Next.js navigate normally.
import Link from "next/link";
import {captureFlightFromLink} from "@/lib/client/flight";

export default function NextFlightLink({slug, children, ...props}) {
  return (
    <Link
      {...props}
      href={`/work/${slug}`}
      onClick={(e) => captureFlightFromLink(slug, e.currentTarget)}
    >
      {children}
    </Link>
  );
}

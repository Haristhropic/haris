"use client";

import Link from "next/link";

export default function ErrorPage({reset}) {
  return (
    <section className="error-page">
      <p className="meta-s">Error</p>
      <h1 className="error-title">Something went wrong</h1>
      <p className="error-text">An unexpected error happened on this page. You can try again, or head back home.</p>
      <div className="error-actions">
        <button type="button" className="error-home" onClick={() => reset()}>Try again</button>
        <Link className="error-link" href="/">Back to home ↗</Link>
      </div>
    </section>
  );
}

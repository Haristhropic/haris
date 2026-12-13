import Link from "next/link";

export default function NotFound() {
  return (
    <section className="error-page">
      <p className="meta-s">Error — 404</p>
      <h1 className="error-code">404</h1>
      <p className="error-text">This page doesn’t exist, or it moved somewhere else. Head back home and pick a direction from there.</p>
      <Link className="error-home" href="/">Back to home <span aria-hidden="true">↗</span></Link>
    </section>
  );
}

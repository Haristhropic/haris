"use client";
// Suspense fallback. During a shared-element flight (work list hover ->
// hero, next-project band) this must stay empty: the flying clone owns the
// transition and no loading UI may flash underneath it.
import {flightPending} from "@/lib/flight";

export default function Loading() {
  if (flightPending()) return null;
  return (
    <div className="loader" role="status">
      <span className="loader-mark" aria-hidden="true">RH</span>
      <span className="loader-track" aria-hidden="true">
        <progress className="loader-progress" aria-label="Loading" />
        <span className="loader-fill" />
      </span>
      <span className="loader-text">Loading</span>
    </div>
  );
}

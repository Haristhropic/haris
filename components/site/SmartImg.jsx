"use client";
// Image with a deterministic dummy-photo fallback: when the local file is
// missing (e.g. a project added in the admin has no screenshot yet), swap in
// a seeded picsum photo once so the slot never renders broken.
export default function SmartImg({src, seed, w = 651, h = 407, alt = "", loading}) {
  return (
    <img src={src} alt={alt} {...(loading ? {loading} : {})} onError={(e) => {
      const el = e.currentTarget;
      if (el.dataset.fb) return;
      el.dataset.fb = "1";
      el.src = `https://picsum.photos/seed/${seed}/${w}/${h}`;
    }} />
  );
}

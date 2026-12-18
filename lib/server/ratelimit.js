// shortcut: in-memory fixed window per server instance (resets on redeploy,
// not shared across instances). Enough to slow scripted abuse against a
// single-admin site; upgrade to KV/edge limiting if abuse gets through.
const hits = new Map();

function bucket(key, windowMs) {
  const now = Date.now();
  let b = hits.get(key);
  if (!b || now >= b.resetAt) {
    if (hits.size > 5000) for (const [k, v] of hits) if (now >= v.resetAt) hits.delete(k);
    b = {count: 0, resetAt: now + windowMs};
    hits.set(key, b);
  }
  return b;
}

export function rateLimited(key, max, windowMs) {
  return bucket(key, windowMs).count >= max;
}

export function recordHit(key, windowMs) {
  bucket(key, windowMs).count++;
}

export function clearHits(key) {
  hits.delete(key);
}

export function clientIp(req) {
  return (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
}

const buckets = new Map();

export function configureApiCors(req, res) {
  const origin = req.headers?.origin;
  const allowed = new Set();
  if (process.env.APP_ORIGIN) {
    try { allowed.add(new URL(process.env.APP_ORIGIN).origin); } catch {}
  }
  if (req.headers?.host) {
    const protocol = req.headers["x-forwarded-proto"] === "http" ? "http" : "https";
    try { allowed.add(new URL(protocol + "://" + req.headers.host).origin); } catch {}
  }
  if (origin) {
    let normalized;
    try { normalized = new URL(origin).origin; } catch { return false; }
    if (!allowed.has(normalized)) return false;
    res.setHeader("Access-Control-Allow-Origin", normalized);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");
  return true;
}

// Best-effort per-instance throttling. Pair with provider-side quota limits;
// serverless instances do not share memory, so this is not a global quota.
export function takeRateLimit(req, namespace, limit, windowMs) {
  const now = Date.now();
  const forwarded = String(req.headers?.["x-forwarded-for"] || "").split(",").map(x => x.trim()).filter(Boolean);
  const ip = String(req.headers?.["x-real-ip"] || forwarded.at(-1) || "unknown");
  const key = namespace + ":" + ip;
  let bucket = buckets.get(key);
  if (!bucket || now - bucket.startedAt >= windowMs) {
    bucket = { startedAt: now, count: 0 };
    buckets.set(key, bucket);
  }
  if (bucket.count >= limit) {
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((windowMs - (now - bucket.startedAt)) / 1000)) };
  }
  bucket.count += 1;
  if (buckets.size > 5000) {
    for (const [entry, value] of buckets) {
      if (now - value.startedAt >= windowMs * 2) buckets.delete(entry);
    }
  }
  return { allowed: true, retryAfter: 0 };
}

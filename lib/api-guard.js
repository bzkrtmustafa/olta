const buckets = globalThis.__yoltaRateBuckets || (globalThis.__yoltaRateBuckets = new Map());
const DEFAULT_ORIGIN = 'https://olta-yolta.vercel.app';
export function guardApiRequest(req, res, { limit = 12, windowMs = 60000 } = {}) {
  const origin = req.headers.origin;
  const allowed = new Set([process.env.APP_ORIGIN, DEFAULT_ORIGIN, 'https://olta-omega.vercel.app'].filter(Boolean));
  if (origin) {
    let sameHost = false;
    try { sameHost = new URL(origin).host === req.headers.host; } catch {}
    if (!allowed.has(origin) && !sameHost) return { ok: false, status: 403, error: 'Origin not allowed' };
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '600');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return { ok: true, preflight: true };
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const ip = forwarded || String(req.headers['x-real-ip'] || 'unknown');
  const now = Date.now();
  let bucket = buckets.get(ip);
  if (!bucket || now - bucket.start >= windowMs) bucket = { start: now, count: 0 };
  bucket.count += 1;
  buckets.set(ip, bucket);
  if (buckets.size > 5000) {
    for (const [key, value] of buckets) if (now - value.start >= windowMs) buckets.delete(key);
    if (buckets.size > 5000) buckets.clear();
  }
  if (bucket.count > limit) {
    const retryAfter = Math.max(1, Math.ceil((windowMs - (now - bucket.start)) / 1000));
    res.setHeader('Retry-After', String(retryAfter));
    return { ok: false, status: 429, error: 'Too many requests', retryAfter };
  }
  return { ok: true, preflight: false };
}

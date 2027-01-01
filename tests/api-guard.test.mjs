import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const guardSource = await readFile(new URL('../lib/api-guard.js', import.meta.url), 'utf8');
const { guardApiRequest } = await import('data:text/javascript;base64,' + Buffer.from(guardSource).toString('base64'));

function response() {
  const headers = {};
  return { headers, setHeader(name, value) { headers[name] = value; } };
}
function request({ origin, ip = '198.51.100.10', method = 'POST', host = 'olta-omega.vercel.app' } = {}) {
  return { method, headers: { ...(origin ? { origin } : {}), host, 'x-forwarded-for': ip } };
}

test('allows configured PWA origin and returns exact CORS origin', () => {
  process.env.APP_ORIGIN = 'https://olta-9z1.pages.dev';
  const res = response();
  const result = guardApiRequest(request({ origin: process.env.APP_ORIGIN }), res);
  assert.equal(result.ok, true);
  assert.equal(res.headers['Access-Control-Allow-Origin'], process.env.APP_ORIGIN);
  assert.equal(res.headers.Vary, 'Origin');
});

test('rejects an unconfigured cross-origin browser request', () => {
  process.env.APP_ORIGIN = 'https://olta-9z1.pages.dev';
  const result = guardApiRequest(request({ origin: 'https://attacker.example' }), response());
  assert.equal(result.ok, false);
  assert.equal(result.status, 403);
});

test('allows preflight without consuming request quota', () => {
  globalThis.__yoltaRateBuckets?.clear();
  const res = response();
  const result = guardApiRequest(request({ method: 'OPTIONS', ip: '198.51.100.11' }), res, { limit: 1 });
  assert.equal(result.ok, true);
  assert.equal(result.preflight, true);
  assert.equal(globalThis.__yoltaRateBuckets.has('198.51.100.11'), false);
});

test('rate limits repeated requests from the same client IP', () => {
  globalThis.__yoltaRateBuckets?.clear();
  const req = request({ ip: '198.51.100.12' });
  assert.equal(guardApiRequest(req, response(), { limit: 2, windowMs: 60000 }).ok, true);
  assert.equal(guardApiRequest(req, response(), { limit: 2, windowMs: 60000 }).ok, true);
  const res = response();
  const limited = guardApiRequest(req, res, { limit: 2, windowMs: 60000 });
  assert.equal(limited.status, 429);
  assert.ok(Number(res.headers['Retry-After']) > 0);
});


test('allows canonical public Vercel API origin', () => {
  const res = response();
  const result = guardApiRequest(request({ origin: 'https://olta-omega.vercel.app' }), res);
  assert.equal(result.ok, true);
  assert.equal(res.headers['Access-Control-Allow-Origin'], 'https://olta-omega.vercel.app');
});

import assert from "node:assert/strict";
import { configureApiCors, takeRateLimit } from "../lib/rate-limit.mjs";

const headers = {};
const res = { setHeader: (key, value) => { headers[key] = value; } };
process.env.APP_ORIGIN = "https://olta-9z1.pages.dev";

assert.equal(configureApiCors({
  headers: { origin: "https://olta-9z1.pages.dev", host: "olta-yolta.vercel.app", "x-forwarded-proto": "https" }
}, res), true);
assert.equal(headers["Access-Control-Allow-Origin"], "https://olta-9z1.pages.dev");
assert.equal(headers["Access-Control-Allow-Methods"], "POST, OPTIONS");

assert.equal(configureApiCors({
  headers: { origin: "https://attacker.example", host: "olta-yolta.vercel.app", "x-forwarded-proto": "https" }
}, { setHeader() {} }), false);

assert.equal(configureApiCors({
  headers: { origin: "https://olta-yolta.vercel.app", host: "olta-yolta.vercel.app", "x-forwarded-proto": "https" }
}, { setHeader() {} }), true);

const req = { headers: { "x-real-ip": "203.0.113.10" } };
assert.equal(takeRateLimit(req, "unit-test", 2, 60_000).allowed, true);
assert.equal(takeRateLimit(req, "unit-test", 2, 60_000).allowed, true);
const blocked = takeRateLimit(req, "unit-test", 2, 60_000);
assert.equal(blocked.allowed, false);
assert.ok(blocked.retryAfter >= 1);
assert.equal(takeRateLimit({ headers: { "x-real-ip": "203.0.113.11" } }, "unit-test", 2, 60_000).allowed, true);
assert.equal(takeRateLimit(req, "different-endpoint", 2, 60_000).allowed, true);

console.log("API security checks passed");

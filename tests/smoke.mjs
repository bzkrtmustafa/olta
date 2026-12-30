import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html=readFileSync('index.html','utf8');
const app=readFileSync('app.js','utf8');
const sw=readFileSync('sw.js','utf8');
const manifest=JSON.parse(readFileSync('manifest.json','utf8'));
assert.match(html,/<html lang="tr">/);
for (const id of ['s-home','s-weather','s-map','s-ai','s-journal','map','chat','catches','toast']) {
  assert.ok(html.includes('id="'+id+'"'), 'Missing YOLTA screen or element: '+id);
}
for (const tab of ['home','weather','map','ai','journal']) {
  assert.ok(html.includes('data-screen="'+tab+'"'), 'Missing navigation tab: '+tab);
}
assert.ok(html.includes('./app.js'));
assert.ok(html.includes('leaflet'));
assert.ok(app.includes('api.open-meteo.com'));
assert.ok(app.includes('marine-api.open-meteo.com'));
assert.ok(app.includes('navigator.geolocation'));
assert.ok(app.includes('localStorage'));
assert.ok(app.includes('function initMap'));
assert.ok(app.includes('function renderCatches'));
assert.ok(sw.includes('cache.addAll(CORE)'));
assert.equal(manifest.display,'standalone');
assert.match(manifest.name,/YOLTA/i);
console.log('YOLTA smoke tests passed.');

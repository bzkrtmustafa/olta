import assert from 'node:assert/strict';
const places=[['İstanbul',41.0082,28.9784],['İzmir',38.4237,27.1428],['Antalya',36.8969,30.7133]];
async function get(url,label){const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);try{const r=await fetch(url,{signal:c.signal,headers:{accept:'application/json'}});if(r.status===429){console.warn(label+': provider rate-limited this CI run; live data check skipped');return null}assert.equal(r.status,200,label+' HTTP '+r.status);const d=await r.json();assert.ok(!d.error,label+' API error '+d.reason);return d}finally{clearTimeout(t)}}
for(const [name,lat,lon] of places){const q='latitude='+lat+'&longitude='+lon+'&timezone=auto';const w=await get('https://api.open-meteo.com/v1/forecast?'+q+'&current=temperature_2m,wind_speed_10m,wind_gusts_10m,pressure_msl&hourly=temperature_2m,wind_speed_10m&forecast_days=1',name+' hava');if(!w)continue;assert.ok(Number.isFinite(w.current?.temperature_2m),name+' hava current missing');assert.ok(w.hourly?.time?.length>0,name+' hourly missing');const m=await get('https://marine-api.open-meteo.com/v1/marine?'+q+'&current=wave_height,wave_period,sea_surface_temperature,ocean_current_velocity,ocean_current_direction&hourly=wave_height,wave_period&forecast_days=1&cell_selection=sea',name+' deniz');if(!m)continue;assert.ok(m.current&&Object.keys(m.current).length>0,name+' marine current missing');console.log(name+': hava OK; deniz API OK; dalga='+String(m.current.wave_height)+' akıntı='+String(m.current.ocean_current_velocity))}


// Exercise production API routing and CORS without invoking Gemini (invalid payloads).
const apiOrigin = 'https://olta-omega.vercel.app';
const pwaOrigin = 'https://olta-9z1.pages.dev';
async function checkApiRoute(path, body, label) {
  const url = apiOrigin + path;
  const preflight = await fetch(url, {
    method: 'OPTIONS',
    headers: {
      Origin: pwaOrigin,
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type'
    },
    signal: AbortSignal.timeout(15000)
  });
  assert.equal(preflight.status, 204, label + ' preflight HTTP ' + preflight.status);
  assert.equal(preflight.headers.get('access-control-allow-origin'), pwaOrigin, label + ' CORS origin mismatch');

  const response = await fetch(url, {
    method: 'POST',
    headers: { Origin: pwaOrigin, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000)
  });
  assert.equal(response.status, 400, label + ' invalid-payload HTTP ' + response.status);
  console.log(label + ': production CORS and API route OK');
}
await checkApiRoute('/api/chat', { question: '' }, 'Gemini chat');
await checkApiRoute('/api/classify-water', { lat: 999, lon: 0 }, 'Water classifier');

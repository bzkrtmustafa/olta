export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const lat = Number(req.query?.lat), lon = Number(req.query?.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return res.status(400).json({ error: 'Geçerli enlem ve boylam gerekli.' });
  }
  const query = '[out:json][timeout:12];(node(around:8000,' + lat + ',' + lon + ')[man_made~"^(pier|jetty|breakwater|groyne)$"];way(around:8000,' + lat + ',' + lon + ')[man_made~"^(pier|jetty|breakwater|groyne)$"];node(around:8000,' + lat + ',' + lon + ')[natural~"^(reef|rock)$"];way(around:8000,' + lat + ',' + lon + ')[natural~"^(reef|rock)$"];node(around:8000,' + lat + ',' + lon + ')[leisure=marina];way(around:8000,' + lat + ',' + lon + ')[leisure=marina];);out center tags;';
  const endpoints = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
  let lastError = 'Harita sağlayıcıları şu anda yanıt vermiyor.';
  for (const endpoint of endpoints) {
    try {
      const upstream = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8', 'User-Agent': 'YOLTA/1.0 (fishing map)' },
        body: 'data=' + encodeURIComponent(query),
        signal: AbortSignal.timeout(8500)
      });
      if (!upstream.ok) { lastError = 'Harita sağlayıcısı HTTP ' + upstream.status; continue; }
      const data = await upstream.json();
      if (!Array.isArray(data.elements)) { lastError = 'Harita sağlayıcısından beklenmeyen yanıt alındı.'; continue; }
      res.setHeader('Cache-Control', 'public, s-maxage=180, stale-while-revalidate=300');
      return res.status(200).json({ elements: data.elements });
    } catch (error) {
      lastError = error.name === 'TimeoutError' || error.name === 'AbortError' ? 'Harita sağlayıcısının yanıt süresi doldu.' : 'Harita sağlayıcısına ulaşılamadı.';
    }
  }
  return res.status(503).json({ error: lastError + ' Biraz sonra tekrar dene.' });
}

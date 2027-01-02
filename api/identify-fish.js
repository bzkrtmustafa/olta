import { guardApiRequest } from '../lib/api-guard.js';

export default async function handler(req, res) {
  const guard = guardApiRequest(req, res, { limit: 6, windowMs: 60000 });
  if (!guard.ok) return res.status(guard.status).json({ error: guard.error, retryAfter: guard.retryAfter });
  if (guard.preflight) return res.status(204).end();
  if (req.method === 'GET' && req.query?.health === '1') return res.status(200).json({ status: 'ok', configured: Boolean(process.env.GEMINI_API_KEY), model: process.env.GEMINI_MODEL || 'gemini-3.8-flash' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!String(req.headers['content-type'] || '').toLowerCase().includes('application/json')) return res.status(415).json({ error: 'Content-Type must be application/json' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: 'Fotoğraftan tanıma servisi yapılandırılmamış (GEMINI_API_KEY).' });
  const mimeType = String(req.body?.mimeType || '');
  const image = String(req.body?.image || '');
  if (!['image/jpeg','image/png','image/webp'].includes(mimeType)) return res.status(400).json({ error: 'JPEG, PNG veya WebP görsel gerekli.' });
  if (!image || image.length > 2200000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(image)) return res.status(413).json({ error: 'Görsel çok büyük veya geçersiz. Daha küçük bir fotoğraf seç.' });
  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
      method: 'POST', signal: AbortSignal.timeout(25000),
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: 'Sen deneyimli bir ihtiyologsun. Fotoğraftaki balığı yalnızca görsel kanıt yeterliyse tanımla. Tahminini kesin gerçek gibi sunma. Türkiye mevzuatına göre avlanabilirlik veya asgari boy uydurma. Görsel balık değilse bunu belirt. Yanıtı yalnızca geçerli JSON olarak ver: {"identified":boolean,"commonName":"Türkçe ad veya Belirsiz","scientificName":"Latince ad veya Belirsiz","confidence":0-100,"visualEvidence":"Kısa görsel özellikler","lookalikes":["Benzer tür"],"caution":"Belirsizlik veya ölçüm uyarısı"}' }] },
        contents: [{ role: 'user', parts: [{ text: 'Fotoğraftaki balığı tanımla. Yalnızca görüntüden çıkarım yap; konum ve boy bilgisi verilmedi.' }, { inline_data: { mime_type: mimeType, data: image } }] }],
        generationConfig: { maxOutputTokens: 500, temperature: 0.2, responseMimeType: 'application/json' }
      })
    });
    if (!response.ok) {
      const upstreamText = await response.text().catch(() => '');
      let detail = '';
      try { detail = JSON.parse(upstreamText).error?.message || ''; } catch {}
      if (response.status === 429) return res.status(503).json({ error: 'Gemini görsel tanıma kotası geçici olarak dolu.' });
      return res.status(502).json({ error: 'Gemini HTTP ' + response.status + (detail ? ': ' + detail.slice(0, 220) : '. Model veya API anahtarı erişimini kontrol et.') });
    }
    const data = await response.json();
    const raw = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
    if (!raw) return res.status(502).json({ error: 'Model tanımlama sonucu döndürmedi.' });
    let result;
    try { result = JSON.parse(raw.replace(/^\`\`\`json\s*/i, '').replace(/\`\`\`$/, '')); }
    catch { return res.status(502).json({ error: 'Model yanıtı okunamadı.' }); }
    return res.status(200).json({
      identified: Boolean(result.identified),
      commonName: String(result.commonName || 'Belirsiz').slice(0, 100),
      scientificName: String(result.scientificName || 'Belirsiz').slice(0, 120),
      confidence: Math.max(0, Math.min(100, Number(result.confidence) || 0)),
      visualEvidence: String(result.visualEvidence || '').slice(0, 500),
      lookalikes: Array.isArray(result.lookalikes) ? result.lookalikes.slice(0, 4).map(x => String(x).slice(0, 100)) : [],
      caution: String(result.caution || 'Tür teşhisi fotoğrafa dayalı tahmindir.').slice(0, 400)
    });
  } catch (error) {
    return res.status(502).json({ error: error.name === 'TimeoutError' || error.name === 'AbortError' ? 'Görsel tanıma zaman aşımına uğradı.' : 'Görsel tanıma servisine ulaşılamadı.' });
  }
}

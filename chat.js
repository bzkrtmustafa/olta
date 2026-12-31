export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const origin = req.headers.origin;
  if (origin && new URL(origin).host !== req.headers.host) return res.status(403).json({ error: 'Forbidden' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: 'AI is not configured' });
  const question = String(req.body?.question || '').trim().slice(0, 500);
  const context = String(req.body?.context || '').slice(0, 300);
  if (!question) return res.status(400).json({ error: 'Question is required' });
  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
      method: 'POST',
      signal: AbortSignal.timeout(20000),
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: 'Sen YOLTA balıkçılık asistanısın. Türkçe, kısa ve düz metinle yanıt ver. Balık varlığı veya av garantisi verme. Av yasağı ve boy limiti için kesin hüküm verme, güncel resmî tebliğe yönlendir. Bilmediğin veriyi uydurma.' }] },
        contents: [{ role: 'user', parts: [{ text: (context ? 'Koşullar: ' + context + '\n' : '') + 'Soru: ' + question }] }]
      })
    });
    if (!r.ok) {
      const info = await r.json().catch(() => null);
      throw new Error('Gemini HTTP ' + r.status + ' ' + (info?.error?.status || ''));
    }
    const data = await r.json();
    const answer = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
    if (!answer) throw new Error('Empty answer');
    return res.status(200).json({ answer });
  } catch (e) {
    const reason = /^(Gemini HTTP|Empty answer)/.test(e.message) ? e.message : e.name;
    console.error('chat failed:', reason);
    return res.status(200).json({ answer: 'Teknik hata: ' + reason });
  }
}

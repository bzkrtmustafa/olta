import { guardApiRequest } from '../lib/api-guard.js';

export default async function handler(req, res) {
  const guard = guardApiRequest(req, res, { limit: 12, windowMs: 60000 });
  if (!guard.ok) return res.status(guard.status).json({ error: guard.error, retryAfter: guard.retryAfter });
  if (guard.preflight) return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!String(req.headers['content-type'] || '').toLowerCase().includes('application/json')) return res.status(415).json({ error: 'Content-Type must be application/json' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: 'AI service is not configured' });
  const question = String(req.body?.question || '').trim();
  const context = String(req.body?.context || '').trim();
  if (!question) return res.status(400).json({ error: 'Question is required' });
  if (question.length > 500 || context.length > 300) return res.status(413).json({ error: 'Request is too large' });
  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
      method: 'POST',
      signal: AbortSignal.timeout(20000),
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: 'Sen YOLTA balıkçılık asistanısın. Türkçe, kısa ve düz metinle yanıt ver. Balık varlığı veya av garantisi verme. Av yasağı ve boy limiti için kesin hüküm verme, güncel resmî tebliğe yönlendir. Bilmediğin veriyi uydurma.' }] },
        contents: [{ role: 'user', parts: [{ text: (context ? 'Koşullar: ' + context + '\\n' : '') + 'Soru: ' + question }] }],
        generationConfig: { maxOutputTokens: 700, temperature: 0.4 }
      })
    });
    if (!r.ok) {
      if (r.status === 429) return res.status(503).json({ error: 'AI quota temporarily unavailable' });
      return res.status(502).json({ error: 'AI provider request failed' });
    }
    const data = await r.json();
    const answer = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim().slice(0, 5000);
    if (!answer) return res.status(502).json({ error: 'AI returned an empty response' });
    return res.status(200).json({ answer });
  } catch (e) {
    return res.status(502).json({ error: e.name === 'TimeoutError' || e.name === 'AbortError' ? 'AI request timed out' : 'AI service unavailable' });
  }
}

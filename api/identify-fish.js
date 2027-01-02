import { guardApiRequest } from '../lib/api-guard.js';

export default async function handler(req, res) {
  const guard = guardApiRequest(req, res, { limit: 5, windowMs: 60000 });
  if (!guard.ok) return res.status(guard.status).json({ error: guard.error, retryAfter: guard.retryAfter });
  if (guard.preflight) return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!String(req.headers['content-type'] || '').toLowerCase().includes('application/json')) return res.status(415).json({ error: 'Content-Type must be application/json' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: 'AI service is not configured' });
  const image = String(req.body?.image || '');
  const mimeType = String(req.body?.mimeType || '').toLowerCase();
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) return res.status(400).json({ error: 'JPEG, PNG or WebP image required' });
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(image) || image.length < 1000 || image.length > 4_000_000) return res.status(413).json({ error: 'Image payload is invalid or too large' });
  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
      method: 'POST',
      signal: AbortSignal.timeout(28000),
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: 'You identify fish from user photographs for a Turkish fishing companion. Never claim certainty beyond visible evidence. If the photo is unclear or not a fish, say species is undetermined. Do not infer legal catch status, minimum size, season, or permission to keep the animal. Distinguish similar species carefully. Return only JSON.' }] },
        contents: [{ role: 'user', parts: [
          { text: 'Identify the visible fish if possible. Respond in Turkish. Provide common Turkish name, scientific name if reasonably identifiable, confidence high/medium/low, visible diagnostic evidence, up to three plausible alternatives, and a short caution. Do not guess if evidence is insufficient.' },
          { inlineData: { mimeType, data: image } }
        ] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 500,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              species: { type: 'STRING' },
              scientificName: { type: 'STRING' },
              confidence: { type: 'STRING', enum: ['high', 'medium', 'low'] },
              visualEvidence: { type: 'STRING' },
              alternatives: { type: 'ARRAY', items: { type: 'STRING' } },
              caution: { type: 'STRING' }
            },
            required: ['species', 'scientificName', 'confidence', 'visualEvidence', 'alternatives', 'caution']
          }
        }
      })
    });
    if (!response.ok) return res.status(response.status === 429 ? 503 : 502).json({ error: response.status === 429 ? 'AI quota temporarily unavailable' : 'AI image analysis failed' });
    const data = await response.json();
    const raw = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
    if (!raw) return res.status(502).json({ error: 'AI returned an empty result' });
    const result = JSON.parse(raw);
    if (!['high', 'medium', 'low'].includes(result.confidence) || !Array.isArray(result.alternatives)) return res.status(502).json({ error: 'AI returned an invalid result' });
    return res.status(200).json({ result });
  } catch (error) {
    return res.status(502).json({ error: error.name === 'TimeoutError' || error.name === 'AbortError' ? 'AI image analysis timed out' : 'AI service unavailable' });
  }
}

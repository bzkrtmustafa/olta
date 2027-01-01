import { configureApiCors, takeRateLimit } from "../lib/rate-limit.mjs";

export default async function handler(req, res) {
  if (!configureApiCors(req, res)) return res.status(403).json({ error: "Forbidden origin" });
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (Number(req.headers?.["content-length"] || 0) > 4096) return res.status(413).json({ error: "Request too large" });

  const rate = takeRateLimit(req, "chat", 12, 5 * 60 * 1000);
  if (!rate.allowed) {
    res.setHeader("Retry-After", String(rate.retryAfter));
    return res.status(429).json({ error: "Too many requests; try again shortly" });
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: "Gemini service is not configured" });
  const question = String(req.body?.question || "").trim().slice(0, 500);
  const context = String(req.body?.context || "").slice(0, 300);
  if (!question) return res.status(400).json({ error: "Question is required" });

  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  try {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent", {
      method: "POST",
      signal: AbortSignal.timeout(20000),
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: "Sen YOLTA balıkçılık asistanısın. Türkçe, kısa ve düz metinle yanıt ver. Balık varlığı veya av garantisi verme. Av yasağı ve boy limiti için kesin hüküm verme, güncel resmî tebliğe yönlendir. Bilmediğin veriyi uydurma." }] },
        contents: [{ role: "user", parts: [{ text: (context ? "Koşullar: " + context + "\n" : "") + "Soru: " + question }] }]
      })
    });
    if (!r.ok) {
      const info = await r.json().catch(() => null);
      return res.status(502).json({ error: "Gemini request failed", providerStatus: r.status, providerCode: info?.error?.status || null });
    }
    const data = await r.json();
    const answer = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("").trim();
    return res.status(200).json({ answer: answer || "Yanıt üretilemedi. Lütfen tekrar dene." });
  } catch (error) {
    return res.status(502).json({ error: "Gemini service unavailable", detail: error.name === "TimeoutError" ? "Request timed out" : "Provider request failed" });
  }
}

# YOLTA OpenAI water classifier

This is a separate Vercel serverless API. It does not require or change Cloudflare Pages configuration.

## Required deployment settings

Deploy this repository as a Vercel project, then add these server-side environment variables in Vercel:
- `OPENAI_API_KEY`: an OpenAI API key with API billing enabled. Never put this value in browser code or commit it.
- `APP_ORIGIN`: `https://olta-9z1.pages.dev`
- Optional `OPENAI_MODEL`: defaults to `gpt-4.1-mini`.

The endpoint will be `https://YOUR-VERCEL-DOMAIN/api/classify-water`. Set it in the frontend before `app.js`:
```html
<script>window.YOLTA_AI_API_URL = 'https://YOUR-VERCEL-DOMAIN/api/classify-water';</script>
```

Until the API is deployed and this URL is configured, the app continues using its existing map-data classifier. The endpoint gathers OpenStreetMap reverse-geocoding and containing-water-polygon evidence, then asks OpenAI to classify it conservatively. Weak evidence returns `unknown`, not a guess.

## Smoke test
```bash
curl -X POST 'https://YOUR-VERCEL-DOMAIN/api/classify-water' -H 'Content-Type: application/json' -d '{"lat":41.0082,"lon":28.9784}'
```

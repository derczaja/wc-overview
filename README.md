WC Overview — BrightSign Dashboard

This is a minimal Next.js scaffold for a World Cup overview dashboard optimized for a BrightSign monitor (1080p). It includes API proxy routes and a `/games` landing page with 60s polling.

Quick start (macOS):

1. Install dependencies

```bash
cd /Users/derczaja/IdeaProjects/Projekte/wc-overview
npm install
```

2. Run dev server

```bash
npm run dev
```

3. Open http://localhost:3000 — it redirects to `/games`.

Environment variables
- `WORLD_CUP_API_BASE` - base URL for the public API (defaults to `https://worldcup26.ir`)

Notes
- The API proxy endpoints will attempt to fetch common paths from the upstream. If the upstream isn't available, mock responses are returned so the UI can be developed locally.
- Pages: `/games` (landing), `/matches`, `/groups`, `/stats`, `/knockout`.
- Navigation is URL-only (no visible nav bar) as requested.

Next steps
- Wire the proxy endpoints to the precise API paths from https://worldcup26.ir/api-docs/ (I left general paths so we can adapt once we confirm exact endpoints)
- Implement flags mapping and improve UI components progressively
- Deploy to Vercel (just connect the repo and set `WORLD_CUP_API_BASE` env var if needed)


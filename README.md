WC Overview — BrightSign Dashboard

This is a minimal Next.js scaffold for a World Cup overview dashboard optimized for a BrightSign monitor (1080p). It includes API proxy routes and responsive pages with live polling.

**Pages:**
- `/games` (landing) — chronological match list with status-based styling
- `/groups` — group standings & tables
- `/stats` — tournament statistics
- `/knockout` — knockout/bracket view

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
- Pages use SWR for polling: `/games` every 60s, others every 2–5 min.
- Navigation is URL-only (no visible nav bar) as requested.
- Light theme, 1080p-optimized, English UI.

Next steps
- Wire proxy endpoints to exact API paths from https://worldcup26.ir/api-docs/
- Complete team→ISO flag mapping
- Implement filters/grouping on `/games` if needed
- Deploy to Vercel


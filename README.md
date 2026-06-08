WC Overview — BrightSign Dashboard

This is a minimal Next.js scaffold for a World Cup overview dashboard optimized for a BrightSign monitor (1080p). It includes API proxy routes and responsive pages with live polling.

**Pages:**
- `/games` (landing) — chronological match list with status-based styling
- `/groups` — group standings & tables
- `/stats` — tournament statistics
- `/knockout` — knockout/bracket view

## Quick Start (Local)

```bash
cd /Users/derczaja/IdeaProjects/Projekte/wc-overview
npm install
npm run dev
```

Open http://localhost:3000 → redirects to `/games`.

## Environment Variables

- `WORLD_CUP_API_BASE` - base URL for the World Cup API (defaults to `https://worldcup26.ir`)

Copy `.env.example` to `.env.local` to customize.

## Deploy to Vercel

1. **Push to GitHub:**
```bash
git remote add origin https://github.com/YOUR_USERNAME/wc-overview.git
git branch -M main
git push -u origin main
```

2. **Connect to Vercel:**
   - Go to https://vercel.com/new
   - Import your GitHub repo
   - Vercel auto-detects Next.js settings
   - Add env var: `WORLD_CUP_API_BASE=https://worldcup26.ir` (optional, has default)
   - Click "Deploy"

3. **Configure BrightSign:**
   - Point BrightSign browser to your Vercel URL (e.g., `https://wc-overview-prod.vercel.app/games`)
   - Set to fullscreen mode
   - Content refreshes every 60s automatically

## Architecture

- **Frontend:** Next.js 13 + TypeScript + Tailwind CSS
- **Data Fetching:** API proxy routes + SWR (60s polling)
- **Teams:** Complete WM26 teams database with ISO2 flags
- **Styling:** Light theme, 1080p-optimized, minimal animations
- **Navigation:** URL-only (no visible nav bar)

## Notes

- Mock data is included; real API integration via proxy routes
- All flag images via flagcdn.com (regional flags via Wikimedia)
- Components: MatchCard, TeamBadge, LiveBadge, GroupTable
- Error handling with graceful fallbacks


import type { NextApiRequest, NextApiResponse } from 'next'
import { getFlagUrl } from '../../utils/flags'

const BASE = process.env.WORLD_CUP_API_BASE || 'https://worldcup26.ir'

async function tryFetch(path: string) {
  try {
    const res = await fetch(`${BASE}${path}`)
    if (!res.ok) return null
    return await res.json()
  } catch (e) {
    return null
  }
}

function normalizeMatches(raw: any) {
  // Attempt to handle a few common shapes. The goal is to return { live, recent, upcoming, lastUpdated }
  const out: any = { live: [], recent: [], upcoming: [], lastUpdated: new Date().toISOString() }

  if (!raw) {
    // Return mock data if upstream is unavailable
    const now = new Date()
    return {
      lastUpdated: now.toISOString(),
      live: [
        {
          id: 'm1',
          home: { name: 'Germany', flagUrl: getFlagUrl({ name: 'Germany', iso2: 'de' }) },
          away: { name: 'France', flagUrl: getFlagUrl({ name: 'France', iso2: 'fr' }) },
          homeScore: 1,
          awayScore: 0,
          status: 'live',
          time: '57',
          startTime: now.toISOString()
        }
      ],
      recent: [
        { 
          id: 'r1', 
          home: { name: 'Brazil', flagUrl: getFlagUrl({ name: 'Brazil', iso2: 'br' }) }, 
          away: { name: 'Argentina', flagUrl: getFlagUrl({ name: 'Argentina', iso2: 'ar' }) }, 
          homeScore: 2, 
          awayScore: 1,
          status: 'finished',
          startTime: new Date(now.getTime() - 7200000).toISOString()
        }
      ],
      upcoming: [
        { 
          id: 'u1', 
          home: { name: 'England', flagUrl: getFlagUrl({ name: 'England', iso2: 'gb' }) }, 
          away: { name: 'Italy', flagUrl: getFlagUrl({ name: 'Italy', iso2: 'it' }) }, 
          homeScore: null,
          awayScore: null,
          status: 'scheduled',
          startTime: new Date(now.getTime() + 3600000).toISOString()
        }
      ]
    }
  }

  // If raw is already our normalized shape
  if (raw.live || raw.recent || raw.upcoming) {
    out.lastUpdated = raw.lastUpdated || out.lastUpdated
    const mapTeam = (t: any) => ({ name: t?.name || t?.team || t?.country || null, iso2: t?.iso2 || t?.code || null, flagUrl: getFlagUrl(t) })
    const enrich = (m: any) => ({
      id: m.id || m.match_id || `${m.home?.name}_${m.away?.name}_${m.start_time}`,
      home: mapTeam(m.home),
      away: mapTeam(m.away),
      homeScore: m.home_score ?? m.homeScore ?? m.score?.home ?? m.home_goals,
      awayScore: m.away_score ?? m.awayScore ?? m.score?.away ?? m.away_goals,
      status: m.status || m.state || m.match_status,
      time: m.minute ?? m.time ?? null,
      startTime: m.start_time ?? m.kickoff ?? null
    })

    out.live = (raw.live || []).map(enrich)
    out.recent = (raw.recent || []).map(enrich)
    out.upcoming = (raw.upcoming || []).map(enrich)
    return out
  }

  // If raw is a list of matches
  if (Array.isArray(raw)) {
    const list = raw
    const mapTeam = (t: any) => ({ name: t?.name || t?.team || t?.country || null, iso2: t?.iso2 || t?.code || null, flagUrl: getFlagUrl(t) })
    for (const m of list) {
      const obj = {
        id: m.id || m.match_id || `${m.home?.name}_${m.away?.name}_${m.start_time}`,
        home: mapTeam(m.home || m.home_team || m.homeTeam),
        away: mapTeam(m.away || m.away_team || m.awayTeam),
        homeScore: m.home_score ?? m.homeScore ?? m.score?.home ?? m.home_goals,
        awayScore: m.away_score ?? m.awayScore ?? m.score?.away ?? m.away_goals,
        status: (m.status || m.state || m.match_status || '').toString().toLowerCase(),
        time: m.minute ?? m.time ?? null,
        startTime: m.start_time ?? m.kickoff ?? null
      }

      if (obj.status && (obj.status.includes('live') || obj.status.includes('in_progress') || obj.time)) out.live.push(obj)
      else if (obj.status && (obj.status.includes('ft') || obj.status.includes('finished') || obj.status.includes('finished'))) out.recent.push(obj)
      else out.upcoming.push(obj)
    }
    out.lastUpdated = new Date().toISOString()
    return out
  }

  // If raw has matches property
  if (raw.matches) {
    return normalizeMatches(raw.matches)
  }

  // Fallback to mocks if we couldn't categorize the response
  const now = new Date()
  return {
    lastUpdated: now.toISOString(),
    live: [
      {
        id: 'm1',
        home: { name: 'Germany', flagUrl: getFlagUrl({ name: 'Germany', iso2: 'de' }) },
        away: { name: 'France', flagUrl: getFlagUrl({ name: 'France', iso2: 'fr' }) },
        homeScore: 1,
        awayScore: 0,
        status: 'live',
        time: '57',
        startTime: now.toISOString()
      }
    ],
    recent: [
      { 
        id: 'r1', 
        home: { name: 'Brazil', flagUrl: getFlagUrl({ name: 'Brazil', iso2: 'br' }) }, 
        away: { name: 'Argentina', flagUrl: getFlagUrl({ name: 'Argentina', iso2: 'ar' }) }, 
        homeScore: 2, 
        awayScore: 1,
        status: 'finished',
        startTime: new Date(now.getTime() - 7200000).toISOString()
      }
    ],
    upcoming: [
      { 
        id: 'u1', 
        home: { name: 'England', flagUrl: getFlagUrl({ name: 'England', iso2: 'gb' }) }, 
        away: { name: 'Italy', flagUrl: getFlagUrl({ name: 'Italy', iso2: 'it' }) }, 
        homeScore: null,
        awayScore: null,
        status: 'scheduled',
        startTime: new Date(now.getTime() + 3600000).toISOString()
      }
    ]
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Try a few probable endpoints from the upstream API
  const upstreamPaths = ['/api/matches', '/matches', '/api/v1/matches']

  let raw = null
  for (const p of upstreamPaths) {
    raw = await tryFetch(p)
    if (raw) break
  }

  const normalized = normalizeMatches(raw)

  // Merge all matches into single chronological list
  const allMatches = [
    ...(normalized.live || []),
    ...(normalized.recent || []),
    ...(normalized.upcoming || [])
  ]

  // Sort by startTime/time: parse ISO or numeric timestamps
  allMatches.sort((a: any, b: any) => {
    const timeA = a.startTime || a.time || '0'
    const timeB = b.startTime || b.time || '0'
    // Try to parse as ISO date
    const dateA = new Date(timeA).getTime() || 0
    const dateB = new Date(timeB).getTime() || 0
    return dateA - dateB
  })

  // Set caching headers for Vercel edge (short cache)
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=30')
  res.status(200).json({
    lastUpdated: normalized.lastUpdated,
    matches: allMatches
  })
}



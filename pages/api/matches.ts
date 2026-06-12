import type { NextApiRequest, NextApiResponse } from 'next'
import { getFlagUrl } from '../../utils/flags'
import {teamsByName} from '../../utils/teams'
import { convertStadiumLocalDateToBerlinIso } from '../../utils/time'

type Stadium = {
  id: string
  name_en?: string
  city_en?: string
  country_en?: string
  region?: string
}

const CET_TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Berlin',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

function normalizeTeamName(name: string | undefined) {
    if (!name) return name
    return teamsByName[name.trim().toLowerCase()]?.name ?? name
}

function getStadiumTimezone(stadium?: Stadium | null) {
  // If the stadium record provides an explicit timezone string, prefer it.
  // The upstream /get/stadiums may include fields like `timezone` or `tz`.
  // Accept both `timezone` and `tz` if present.
  // Normalize to a string understood by Intl (IANA time zone name).
  const explicitTz = (stadium as any)?.timezone ?? (stadium as any)?.tz
  if (typeof explicitTz === 'string' && explicitTz.trim().length > 0) return explicitTz.trim()

  const city = (stadium?.city_en ?? '').toLowerCase()
  const country = (stadium?.country_en ?? '').toLowerCase()
  const region = (stadium?.region ?? '').toLowerCase()

  if (country === 'canada') {
    return region === 'eastern' || city.includes('toronto') ? 'America/Toronto' : 'America/Vancouver'
  }

  if (country === 'mexico') {
    return region === 'central' || city.includes('guadalajara') || city.includes('monterrey') || city.includes('mexico city')
      ? 'America/Mexico_City'
      : 'America/Mexico_City'
  }

  if (country === 'united states') {
    if (region === 'eastern') return 'America/New_York'
    if (region === 'central') return 'America/Chicago'
    if (region === 'mountain') return 'America/Denver'
    return 'America/Los_Angeles'
  }

  return 'Europe/Berlin'
}

function convertLocalDateToCEST(localDate: string | undefined, stadium?: Stadium | null) {
  // Return an ISO string in Berlin time (CEST/CET depending on date).
  // Use the shared time util which converts a stadium-local wall-clock
  // time (e.g. "06/15/2026 20:00") in the provided time zone into a
  // UTC instant and then serializes to ISO. This ISO can be consumed by
  // the client and formatted into Europe/Berlin consistently.
  try {
    return convertStadiumLocalDateToBerlinIso(localDate, getStadiumTimezone(stadium))
  } catch (e) {
    // Fallback: return null on parse/convert errors
    return null
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const BASE = (process.env.WORLD_CUP_API_BASE as string) || 'https://worldcup26.ir'
  
  try {
    const [gamesResponse, stadiumsResponse] = await Promise.all([
      fetch(`${BASE}/get/games`),
      fetch(`${BASE}/get/stadiums`),
    ])

    const raw = await gamesResponse.json()
    const stadiumsRaw = await stadiumsResponse.json()
    const games = raw.games || []
    const stadiums: Stadium[] = stadiumsRaw.stadiums || []
    const stadiumById = new Map(stadiums.map((stadium) => [String(stadium.id), stadium]))

    // Map games to matches and compute `startTime` as an ISO string in Berlin
    // time. Then sort by that ISO instant.
    const mapped = games.map((m: any) => {
      const stadium = stadiumById.get(String(m.stadium_id)) ?? null
      const startTimeIso = convertLocalDateToCEST(m.local_date, stadium)

      return {
        id: m.id || m._id,
        home: { name: normalizeTeamName(m.home_team_name_en), iso2: null, flagUrl: null as any },
        away: { name: normalizeTeamName(m.away_team_name_en), iso2: null, flagUrl: null as any },
        status: m.finished === 'TRUE' ? 'finished' : (m.time_elapsed !== 'notstarted' ? 'live' : 'scheduled'),
          homeScore: m.time_elapsed !== 'notstarted' && m.home_score != null && m.home_score !== '' ? parseInt(m.home_score) : null,
          awayScore: m.time_elapsed !== 'notstarted' && m.away_score != null && m.away_score !== '' ? parseInt(m.away_score) : null,
          time: (m.time_elapsed && m.time_elapsed !== 'notstarted' && m.time_elapsed !== 'live' && m.time_elapsed !== 'finished') ? m.time_elapsed : null,
        startTime: startTimeIso,
        group: m.group,
        matchday: m.matchday,
        stadium_id: m.stadium_id,
        _rawLocalDate: m.local_date,
      }
    })

    const matches = mapped.sort((a: any, b: any) => {
      const tA = a.startTime ? new Date(a.startTime).getTime() : 0
      const tB = b.startTime ? new Date(b.startTime).getTime() : 0
      return tA - tB
    })

    // Enrich with flags
    for (const m of matches) {
      m.home.flagUrl = getFlagUrl(m.home)
      m.away.flagUrl = getFlagUrl(m.away)
    }

    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=30')
    res.status(200).json({
      lastUpdated: new Date().toISOString(),
      matches
    })
  } catch (e) {
      console.error('Error fetching matches:', e)
      // Return empty list instead of mock - only show real API data
    res.status(200).json({
      lastUpdated: new Date().toISOString(),
        matches: []
    })
  }
}



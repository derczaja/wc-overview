import type { NextApiRequest, NextApiResponse } from 'next'
import { getFlagUrl } from '../../utils/flags'
import {teamsByName} from '../../utils/teams'

function normalizeTeamName(name: string | undefined) {
    if (!name) return name
    return teamsByName[name.trim().toLowerCase()]?.name ?? name
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const BASE = (process.env.WORLD_CUP_API_BASE as string) || 'https://worldcup26.ir'
  
  try {
    const response = await fetch(`${BASE}/get/games`)
    const raw = await response.json()
    const games = raw.games || []

    // Sort by local_date and map to normalized format
    const sorted = [...games].sort((a: any, b: any) => {
      const dateA = new Date(a.local_date).getTime()
      const dateB = new Date(b.local_date).getTime()
      return dateA - dateB
    })

    const matches = sorted.map((m: any) => ({
      id: m.id || m._id,
        home: {name: normalizeTeamName(m.home_team_name_en), iso2: null, flagUrl: null as any},
        away: {name: normalizeTeamName(m.away_team_name_en), iso2: null, flagUrl: null as any},
      homeScore: parseInt(m.home_score) || null,
      awayScore: parseInt(m.away_score) || null,
      status: m.finished === 'TRUE' ? 'finished' : (m.time_elapsed !== 'notstarted' ? 'live' : 'scheduled'),
      time: m.time_elapsed === 'notstarted' ? null : m.time_elapsed,
      startTime: m.local_date,
      group: m.group,
      matchday: m.matchday,
      stadium_id: m.stadium_id
    }))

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



import type { NextApiRequest, NextApiResponse } from 'next'
import { getFlagUrl } from '../../utils/flags'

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
      home: { name: m.home_team_name_en, iso2: null, flagUrl: null as any },
      away: { name: m.away_team_name_en, iso2: null, flagUrl: null as any },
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
    // Fallback to mock
    res.status(200).json({
      lastUpdated: new Date().toISOString(),
      matches: [
        {
          id: 'm1',
          home: { name: 'Germany', flagUrl: getFlagUrl({ name: 'Germany', iso2: 'de' }) },
          away: { name: 'France', flagUrl: getFlagUrl({ name: 'France', iso2: 'fr' }) },
          homeScore: 1,
          awayScore: 0,
          status: 'live',
          time: '57',
          startTime: new Date().toISOString()
        }
      ]
    })
  }
}



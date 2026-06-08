import type { NextApiRequest, NextApiResponse } from 'next'
import { WC26_TEAMS } from '../../utils/teams'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const BASE = (process.env.WORLD_CUP_API_BASE as string) || 'https://worldcup26.ir'
  
  try {
    const response = await fetch(`${BASE}/get/groups`)
    const raw = await response.json()
    const groupsData = raw.groups || []

    // Create a map of team_id -> team_name
    const teamMap: Record<string, any> = {}
    for (const team of WC26_TEAMS) {
      // You might need to adjust this based on actual team IDs from the API
      teamMap[team.name.toLowerCase()] = team
    }

    const groups = groupsData.map((g: any) => ({
      name: `Group ${g.name}`,
      table: (g.teams || []).map((t: any) => {
        const teamObj = WC26_TEAMS.find((tm: any) => tm.name) // Placeholder
        return {
          team: teamObj?.name || `Team ${t.team_id}`,
          iso2: teamObj?.iso2,
          played: parseInt(t.mp) || 0,
          wins: parseInt(t.w) || 0,
          draws: parseInt(t.d) || 0,
          losses: parseInt(t.l) || 0,
          gf: parseInt(t.gf) || 0,
          ga: parseInt(t.ga) || 0,
          gd: parseInt(t.gd) || 0,
          points: parseInt(t.pts) || 0
        }
      })
    }))

    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=60')
    res.status(200).json({
      lastUpdated: new Date().toISOString(),
      groups
    })
  } catch (e) {
    // Mock fallback
    res.status(200).json({
      lastUpdated: new Date().toISOString(),
      groups: [
        {
          name: 'Group A',
          table: [
            { team: 'Germany', played: 1, wins: 1, draws: 0, losses: 0, gf: 2, ga: 0, gd: 2, points: 3 }
          ]
        }
      ]
    })
  }
}


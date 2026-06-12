import type { NextApiRequest, NextApiResponse } from 'next'
import {WC26_TEAMS, teamsByName} from '../../utils/teams'

function normalizeTeamName(name: string | undefined): string {
    if (!name) return ''
    return teamsByName[name.trim().toLowerCase()]?.name ?? name.trim()
}

function computeH2H(teamNames: string[], games: any[]) {
    const nameSet = new Set(teamNames)
    const stats: Record<string, { pts: number; gd: number; gf: number }> = {}
    for (const n of teamNames) stats[n] = {pts: 0, gd: 0, gf: 0}

    for (const m of games) {
        if (m.finished !== 'TRUE') continue
        const home = normalizeTeamName(m.home_team_name_en)
        const away = normalizeTeamName(m.away_team_name_en)
        if (!nameSet.has(home) || !nameSet.has(away)) continue

        const hg = parseInt(m.home_score) || 0
        const ag = parseInt(m.away_score) || 0
        stats[home].gf += hg
        stats[home].gd += hg - ag
        stats[away].gf += ag
        stats[away].gd += ag - hg
        if (hg > ag) {
            stats[home].pts += 3
        } else if (hg === ag) {
            stats[home].pts += 1;
            stats[away].pts += 1
        } else {
            stats[away].pts += 3
        }
    }
    return stats
}

function sortGroup(teams: any[], groupGames: any[]): any[] {
    const sorted = [...teams].sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points
        if (b.gd !== a.gd) return b.gd - a.gd
        if (b.gf !== a.gf) return b.gf - a.gf
        return 0
    })

    const result: any[] = []
    let i = 0
    while (i < sorted.length) {
        let j = i + 1
        while (
            j < sorted.length &&
            sorted[j].points === sorted[i].points &&
            sorted[j].gd === sorted[i].gd &&
            sorted[j].gf === sorted[i].gf
            ) j++

        if (j - i > 1) {
            const tied = sorted.slice(i, j)
            const names = tied.map((t: any) => t.team)
            const h2h = computeH2H(names, groupGames)
            tied.sort((a: any, b: any) => {
                const pd = (h2h[b.team]?.pts ?? 0) - (h2h[a.team]?.pts ?? 0)
                if (pd !== 0) return pd
                const gdd = (h2h[b.team]?.gd ?? 0) - (h2h[a.team]?.gd ?? 0)
                if (gdd !== 0) return gdd
                const gfd = (h2h[b.team]?.gf ?? 0) - (h2h[a.team]?.gf ?? 0)
                if (gfd !== 0) return gfd
                return a.team.localeCompare(b.team)
            })
            result.push(...tied)
        } else {
            result.push(sorted[i])
        }
        i = j
    }
    return result
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const BASE = (process.env.WORLD_CUP_API_BASE as string) || 'https://worldcup26.ir'

  try {
      const [groupsResponse, teamsResponse, gamesResponse] = await Promise.all([
          fetch(`${BASE}/get/groups`),
          fetch(`${BASE}/get/teams`),
          fetch(`${BASE}/get/games`),
      ])

      if (!groupsResponse.ok || !teamsResponse.ok) {
          throw new Error(`API error: groups ${groupsResponse.status}, teams ${teamsResponse.status}`)
      }

      const groupsData = await groupsResponse.json()
      const teamsData = await teamsResponse.json()
      const gamesData = gamesResponse.ok ? await gamesResponse.json() : {games: []}
      const allGames: any[] = gamesData.games || []

      // Build team ID → team object map
    const teamMap: Record<string, any> = {}
      if (Array.isArray(teamsData.teams)) {
          for (const apiTeam of teamsData.teams) {
              const teamId = apiTeam.id || apiTeam.team_id
              const teamName = apiTeam.name_en || apiTeam.name || apiTeam.team_name || ''
              if (!teamName || !teamId) continue
              const teamObj =
                  teamsByName[teamName.toLowerCase()] ||
                  WC26_TEAMS.find((tm: any) => tm.name.toLowerCase() === teamName.toLowerCase())
              teamMap[teamId] = teamObj || {name: teamName, iso2: apiTeam.iso2 || apiTeam.country_code}
          }
    }

      const groups = (groupsData.groups || [])
          .map((g: any) => {
              let groupName = g.name || g.group_name || ''
              if (groupName && !groupName.includes('Group')) groupName = `Group ${groupName}`

              const table = (g.teams || []).map((t: any) => {
                  const teamId = t.team_id || t.id
                  let teamObj = teamId ? teamMap[teamId] : null
                  if (!teamObj) {
                      const teamName = t.team || t.team_name || t.name_en || ''
                      teamObj =
                          teamsByName[teamName.toLowerCase()] ||
                          WC26_TEAMS.find((tm: any) => tm.name.toLowerCase() === teamName.toLowerCase())
                  }

                  const gf = parseInt(t.gf) || parseInt(t.goals_for) || 0
                  const ga = parseInt(t.ga) || parseInt(t.goals_against) || 0

                  return {
                      team: teamObj?.name || t.team || t.team_name || t.name_en || `Team ${t.team_id}`,
                      iso2: teamObj?.iso2,
                      played: parseInt(t.mp) || parseInt(t.played) || 0,
                      wins: parseInt(t.w) || parseInt(t.wins) || 0,
                      draws: parseInt(t.d) || parseInt(t.draws) || 0,
                      losses: parseInt(t.l) || parseInt(t.losses) || 0,
                      gf,
                      ga,
                      gd: parseInt(t.gd) || gf - ga,
                      points: parseInt(t.pts) || parseInt(t.points) || 0,
                  }
              })

              // Filter games to those between teams in this group
              const groupTeamNames = new Set(table.map((t: any) => t.team))
              const groupGames = allGames.filter((m: any) => {
                  const home = normalizeTeamName(m.home_team_name_en)
                  const away = normalizeTeamName(m.away_team_name_en)
                  return groupTeamNames.has(home) && groupTeamNames.has(away)
              })

              return {name: groupName, table: sortGroup(table, groupGames)}
      })
          .sort((a: any, b: any) => a.name.localeCompare(b.name))

      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=30')
      res.status(200).json({lastUpdated: new Date().toISOString(), groups})
  } catch (e) {
      console.error('Standings API error:', e)
      res.status(500).json({
      lastUpdated: new Date().toISOString(),
          groups: [],
          error: `Failed to fetch standings data: ${e instanceof Error ? e.message : 'Unknown error'}`,
    })
  }
}

import type { NextApiRequest, NextApiResponse } from 'next'
import {teamsByName} from '../../utils/teams'

function normalizeTeamName(name: string | undefined): string {
    if (!name) return ''
    return teamsByName[name.trim().toLowerCase()]?.name ?? name.trim()
}

function computeH2H(teamNames: string[], games: any[]) {
    const nameSet = new Set(teamNames)
    const stats: Record<string, { pts: number; gd: number; gf: number }> = {}
    for (const n of teamNames) stats[n] = {pts: 0, gd: 0, gf: 0}

    for (const m of games) {
        const home = m.home
        const away = m.away
        if (!nameSet.has(home) || !nameSet.has(away)) continue

        const hg = m.homeScore ?? 0
        const ag = m.awayScore ?? 0
        stats[home].gf += hg
        stats[home].gd += hg - ag
        stats[away].gf += ag
        stats[away].gd += ag - hg
        if (hg > ag) {
            stats[home].pts += 3
        } else if (hg === ag) {
            stats[home].pts += 1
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
  try {
      const [groupsResponse, matchesResponse] = await Promise.all([
          fetch('https://api.openligadb.de/getgrouptable/wm26/2026'),
          fetch('https://api.openligadb.de/getmatchdata/wm26/2026'),
      ])

      if (!groupsResponse.ok) throw new Error(`API error: ${groupsResponse.status}`)

      const groupsData: any[] = await groupsResponse.json()
      const allMatches: any[] = matchesResponse.ok ? await matchesResponse.json() : []

      // Pre-compute finished games in normalized format for H2H
      const finishedGames = allMatches
          .filter((m: any) => m.matchIsFinished)
          .map((m: any) => {
              const finalResult = (m.matchResults ?? []).find((r: any) => r.resultTypeID === 2)
              return {
                  home: normalizeTeamName(m.team1?.teamName),
                  away: normalizeTeamName(m.team2?.teamName),
                  homeScore: finalResult?.pointsTeam1 ?? 0,
                  awayScore: finalResult?.pointsTeam2 ?? 0,
              }
          })

      const validGroupNames = new Set(['A','B','C','D','E','F','G','H','I','J','K','L'])

      const groups = groupsData.map((g: any) => {
          const groupName = (g.teamGroupName ?? '').replace('Gruppe', 'Group')

          const table = (g.teams ?? []).map((t: any) => {
              const teamName = normalizeTeamName(t.teamName)
              const teamObj = teamsByName[teamName.toLowerCase()]
              return {
                  team: teamName,
                  iso2: teamObj?.iso2 ?? null,
                  played: t.matches ?? 0,
                  wins: t.won ?? 0,
                  draws: t.draw ?? 0,
                  losses: t.lost ?? 0,
                  gf: t.goals ?? 0,
                  ga: t.opponentGoals ?? 0,
                  gd: t.goalDiff ?? 0,
                  points: t.points ?? 0,
              }
          })

          const groupTeamNames = new Set(table.map((t: any) => t.team))
          const groupGames = finishedGames.filter(
              (m) => groupTeamNames.has(m.home) && groupTeamNames.has(m.away)
          )

          return {name: groupName, table: sortGroup(table, groupGames)}
      }).filter((g: any) => {
          const letter = g.name.replace('Group ', '').trim()
          return validGroupNames.has(letter)
      }).sort((a: any, b: any) => a.name.localeCompare(b.name))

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

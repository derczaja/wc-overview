import type { NextApiRequest, NextApiResponse } from 'next'
import { getFlagUrl } from '../../utils/flags'
import { teamsByName } from '../../utils/teams'

function normalizeTeamName(name: string | undefined): string | undefined {
  if (!name) return name
  return teamsByName[name.trim().toLowerCase()]?.name ?? name
}

function getScore(m: any, isScheduled: boolean): { home: number | null; away: number | null } {
  if (isScheduled) return { home: null, away: null }
  const finalResult = (m.matchResults ?? []).find((r: any) => r.resultTypeID === 2)
  if (finalResult) return { home: finalResult.pointsTeam1, away: finalResult.pointsTeam2 }
  const goals: any[] = m.goals ?? []
  if (goals.length > 0) {
    const last = goals[goals.length - 1]
    return { home: last.scoreTeam1, away: last.scoreTeam2 }
  }
  return { home: 0, away: 0 }
}

const ROUND_NAMES: Record<number, string> = {
  4: 'Round of 32',
  5: 'Round of 16',
  6: 'Quarter-final',
  7: 'Semi-final',
  8: 'Final',
  9: 'Third place',
}

function buildTeam(name: string | undefined) {
  if (!name) return { name: undefined, iso2: null, flagUrl: null }
  const team = teamsByName[name.toLowerCase()]
  return {
    name,
    iso2: team?.iso2 ?? null,
    flagUrl: team ? getFlagUrl(team) : null,
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const response = await fetch('https://api.openligadb.de/getmatchdata/wm26/2026')
    if (!response.ok) throw new Error(`API error: ${response.status}`)
    const data: any[] = await response.json()
    const now = new Date()

    const koMatches = data.filter((m: any) => (m.group?.groupOrderID ?? 0) >= 4)

    const byRound = new Map<number, any[]>()
    for (const m of koMatches) {
      const ord = m.group?.groupOrderID ?? 4
      if (!byRound.has(ord)) byRound.set(ord, [])
      byRound.get(ord)!.push(m)
    }

    const rounds = [...byRound.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([ord, matches]) => {
        const sorted = [...matches].sort(
          (a, b) => new Date(a.matchDateTimeUTC).getTime() - new Date(b.matchDateTimeUTC).getTime()
        )
        return {
          name: ROUND_NAMES[ord] ?? `Round ${ord - 3}`,
          matches: sorted.map((m: any) => {
            const homeName = normalizeTeamName(m.team1?.teamName)
            const awayName = normalizeTeamName(m.team2?.teamName)
            const matchTime = new Date(m.matchDateTimeUTC)
            let status: 'scheduled' | 'live' | 'finished'
            if (m.matchIsFinished) {
              status = 'finished'
            } else if (matchTime <= now) {
              status = 'live'
            } else {
              status = 'scheduled'
            }
            const score = getScore(m, status === 'scheduled')
            return {
              id: m.matchID,
              home: buildTeam(homeName),
              away: buildTeam(awayName),
              status,
              homeScore: score.home,
              awayScore: score.away,
              startTime: m.matchDateTimeUTC,
            }
          }),
        }
      })

    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=30')
    res.status(200).json({ lastUpdated: new Date().toISOString(), rounds })
  } catch (e) {
    console.error('Error fetching bracket:', e)
    res.status(200).json({ lastUpdated: new Date().toISOString(), rounds: [] })
  }
}

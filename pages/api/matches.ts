import type { NextApiRequest, NextApiResponse } from 'next'
import { getFlagUrl } from '../../utils/flags'
import {teamsByName, WC26_TEAMS} from '../../utils/teams'

function normalizeTeamName(name: string | undefined) {
    if (!name) return name
    return teamsByName[name.trim().toLowerCase()]?.name ?? name
}

function getGroupForTeam(teamName: string | undefined): string | null {
    if (!teamName) return null
    const team = WC26_TEAMS.find(t => t.name.toLowerCase() === teamName.toLowerCase())
    return team?.group ?? null
}

function getRoundLabel(groupName: string | undefined): string | null {
    if (!groupName) return null
    const g = groupName.toLowerCase()
    if (g.startsWith('gruppenphase')) return null
    if (g.includes('sechzehntelfinale')) return 'Round of 32'
    if (g.includes('achtelfinale')) return 'Round of 16'
    if (g.includes('viertelfinale')) return 'Quarter-Final'
    if (g.includes('halbfinale')) return 'Semi-Final'
    if (g.includes('finale')) return 'Final'
    return groupName
}

function getScore(m: any, isScheduled: boolean): { home: number | null; away: number | null } {
    if (isScheduled) return {home: null, away: null}

    const etResult = (m.matchResults ?? []).find((r: any) => r.resultTypeID === 4)
    if (etResult) return {home: etResult.pointsTeam1, away: etResult.pointsTeam2}

    const finalResult = (m.matchResults ?? []).find((r: any) => r.resultTypeID === 2)
    if (finalResult) return {home: finalResult.pointsTeam1, away: finalResult.pointsTeam2}

    const regularGoals = (m.goals ?? []).filter((g: any) => !(g.isPenalty && g.matchMinute == null))
    if (regularGoals.length > 0) {
        const last = regularGoals[regularGoals.length - 1]
        return {home: last.scoreTeam1, away: last.scoreTeam2}
    }

    return {home: 0, away: 0}
}

function getPenaltyScore(m: any): { home: number | null; away: number | null } {
    const penaltyGoals = (m.goals ?? []).filter((g: any) => g.isPenalty && g.matchMinute == null)
    if (penaltyGoals.length === 0) return {home: null, away: null}
    const sorted = [...penaltyGoals].sort((a: any, b: any) => a.goalID - b.goalID)
    const last = sorted[sorted.length - 1]
    return {home: last.scoreTeam1, away: last.scoreTeam2}
}

function hasExtraTime(m: any): boolean {
    return (m.goals ?? []).some((g: any) => g.matchMinute != null && g.matchMinute > 90)
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
      const response = await fetch('https://api.openligadb.de/getmatchdata/wm26/2026')
      if (!response.ok) throw new Error(`API error: ${response.status}`)

      const data: any[] = await response.json()
      const now = new Date()

      const matches = data.map((m: any) => {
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
          const penalty = status !== 'scheduled' ? getPenaltyScore(m) : {home: null, away: null}
          const extraTime = status !== 'scheduled' && hasExtraTime(m)
          const round = getRoundLabel(m.group?.groupName)
          const group = round === null ? getGroupForTeam(homeName) : null

      return {
          id: m.matchID,
          home: {name: homeName, iso2: null, flagUrl: null as any},
          away: {name: awayName, iso2: null, flagUrl: null as any},
          status,
          homeScore: score.home,
          awayScore: score.away,
          penaltyHomeScore: penalty.home,
          penaltyAwayScore: penalty.away,
          hasExtraTime: extraTime,
          time: null,
          startTime: m.matchDateTimeUTC,
          group: group ?? null,
          round: round ?? null,
          matchday: m.group?.groupOrderID ?? null,
      }
      }).sort((a: any, b: any) => {
      const tA = a.startTime ? new Date(a.startTime).getTime() : 0
      const tB = b.startTime ? new Date(b.startTime).getTime() : 0
      return tA - tB
    })

    for (const m of matches) {
      m.home.flagUrl = getFlagUrl(m.home)
      m.away.flagUrl = getFlagUrl(m.away)
    }

    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=30')
      res.status(200).json({lastUpdated: new Date().toISOString(), matches})
  } catch (e) {
      console.error('Error fetching matches:', e)
      res.status(200).json({lastUpdated: new Date().toISOString(), matches: []})
  }
}
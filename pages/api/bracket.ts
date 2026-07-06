import type { NextApiRequest, NextApiResponse } from 'next'
import { getFlagUrl } from '../../utils/flags'
import { teamsByName } from '../../utils/teams'

function normalizeTeamName(name: string | undefined): string | undefined {
  if (!name) return name
  return teamsByName[name.trim().toLowerCase()]?.name ?? name
}

function getScore(m: any, isScheduled: boolean): { home: number | null; away: number | null } {
  if (isScheduled) return { home: null, away: null }
  const etResult = (m.matchResults ?? []).find((r: any) => r.resultTypeID === 4)
  if (etResult) return { home: etResult.pointsTeam1, away: etResult.pointsTeam2 }
  const finalResult = (m.matchResults ?? []).find((r: any) => r.resultTypeID === 2)
  if (finalResult) return { home: finalResult.pointsTeam1, away: finalResult.pointsTeam2 }
  const regularGoals = (m.goals ?? []).filter((g: any) => !(g.isPenalty && g.matchMinute == null))
  if (regularGoals.length > 0) {
    const last = regularGoals[regularGoals.length - 1]
    return { home: last.scoreTeam1, away: last.scoreTeam2 }
  }
  return { home: 0, away: 0 }
}

function getPenaltyScore(m: any): { home: number | null; away: number | null } {
  const penaltyGoals = (m.goals ?? []).filter((g: any) => g.isPenalty && g.matchMinute == null)
  if (penaltyGoals.length === 0) return { home: null, away: null }
  const sorted = [...penaltyGoals].sort((a: any, b: any) => a.goalID - b.goalID)
  const last = sorted[sorted.length - 1]
  return { home: last.scoreTeam1, away: last.scoreTeam2 }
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

// FIFA 3-letter trigrams used by openligadb for unplayed KO round placeholders
const TRIGRAM_MAP: Record<string, string> = {
  RSA: 'South Africa', CAN: 'Canada', BRA: 'Brazil', JPN: 'Japan',
  DEU: 'Germany', PAR: 'Paraguay', NED: 'Netherlands', MAR: 'Morocco',
  CIV: 'Ivory Coast', NOR: 'Norway', FRA: 'France', SWE: 'Sweden',
  MEX: 'Mexico', ECU: 'Ecuador', ENG: 'England', COD: 'DR Congo',
  BEL: 'Belgium', SEN: 'Senegal', USA: 'United States', BIH: 'Bosnia and Herzegovina',
  ESP: 'Spain', AUT: 'Austria', POR: 'Portugal', CRO: 'Croatia',
  SUI: 'Switzerland', ALG: 'Algeria', AUS: 'Australia', EGY: 'Egypt',
  ARG: 'Argentina', CPV: 'Cape Verde', COL: 'Colombia', GHA: 'Ghana',
}

function findMatchForCode(code: string, matches: any[], used: Set<any>): any | undefined {
  const normalized = code.trim().toLowerCase()
  const fullName = (TRIGRAM_MAP[code.trim().toUpperCase()] ?? '').toLowerCase()
  // Also normalize the code itself (e.g. German "Kanada" → "Canada") to match normalized match team names
  const normalizedCode = (normalizeTeamName(code.trim()) ?? '').toLowerCase()
  for (const m of matches) {
    if (used.has(m)) continue
    const home = (normalizeTeamName(m.team1?.teamName) ?? '').toLowerCase()
    const away = (normalizeTeamName(m.team2?.teamName) ?? '').toLowerCase()
    if (home === normalized || away === normalized ||
        (fullName && (home === fullName || away === fullName)) ||
        (normalizedCode && (home === normalizedCode || away === normalizedCode))) return m
  }
  return undefined
}

// Reorder outerRound matches so each pair aligns with its innerRound match.
// innerRound team names may be trigram composites like "RSA/CAN" or actual team names.
function reorderByNextRound(outerMatches: any[], innerMatches: any[]): any[] {
  const ordered: any[] = []
  const used = new Set<any>()

  for (const inner of innerMatches) {
    const homeCodes = (inner.team1?.teamName ?? '').split('/')
    const awayCodes = (inner.team2?.teamName ?? '').split('/')

    let homeMatch: any
    for (const code of homeCodes) {
      homeMatch = findMatchForCode(code, outerMatches, used)
      if (homeMatch) break
    }
    if (homeMatch) { ordered.push(homeMatch); used.add(homeMatch) }

    let awayMatch: any
    for (const code of awayCodes) {
      awayMatch = findMatchForCode(code, outerMatches, used)
      if (awayMatch) break
    }
    if (awayMatch) { ordered.push(awayMatch); used.add(awayMatch) }
  }

  for (const m of outerMatches) {
    if (!used.has(m)) ordered.push(m)
  }
  return ordered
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

    // Sort each round by datetime, then reorder outer rounds to align with bracket path
    const sortedRounds = new Map<number, any[]>()
    for (const [ord, matches] of byRound.entries()) {
      sortedRounds.set(ord, [...matches].sort(
        (a, b) => new Date(a.matchDateTimeUTC).getTime() - new Date(b.matchDateTimeUTC).getTime()
      ))
    }
    // Reorder each round so pairs feed correctly into the next round.
    // Process inside-out: align QF→SF first, then R16→QF, then R32→R16.
    // This ensures each outer round is aligned against an already-bracket-ordered inner round.
    // Round IDs: 4=R32, 5=R16, 6=QF, 7=SF
    const outerToInner: [number, number][] = [[6, 7], [5, 6], [4, 5]]
    for (const [outer, inner] of outerToInner) {
      if (sortedRounds.has(outer) && sortedRounds.has(inner)) {
        sortedRounds.set(outer, reorderByNextRound(sortedRounds.get(outer)!, sortedRounds.get(inner)!))
      }
    }

    const rounds = [...sortedRounds.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([ord, sorted]) => {
        return {
          name: ROUND_NAMES[ord] ?? `Round ${ord - 3}`,
          matches: sorted.map((m: any) => {
            const homeName = normalizeTeamName(m.team1?.teamName)
            const awayName = normalizeTeamName(m.team2?.teamName)
            const matchTime = new Date(m.matchDateTimeUTC)
            const hasPenaltyGoals = (m.goals ?? []).some((g: any) => g.isPenalty && g.matchMinute == null)
            let status: 'scheduled' | 'live' | 'finished'
            if (m.matchIsFinished || hasPenaltyGoals) {
              status = 'finished'
            } else if (matchTime <= now) {
              status = 'live'
            } else {
              status = 'scheduled'
            }
            const score = getScore(m, status === 'scheduled')
            const penalty = status === 'finished' ? getPenaltyScore(m) : { home: null, away: null }
            const hasExtraTime = (m.matchResults ?? []).some((r: any) => r.resultTypeID === 4)
            return {
              id: m.matchID,
              home: buildTeam(homeName),
              away: buildTeam(awayName),
              status,
              homeScore: score.home,
              awayScore: score.away,
              penaltyHomeScore: penalty.home,
              penaltyAwayScore: penalty.away,
              hasExtraTime,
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

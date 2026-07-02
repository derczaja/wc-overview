import React, { useEffect, useRef, useState } from 'react'
import useSWR from 'swr'
import TeamBadge from '../components/TeamBadge'
import { formatDateInBerlin, formatTimeInBerlin } from '../utils/time'

const fetcher = (url: string) => fetch(url).then(r => r.json())

const TOTAL_H = 864   // height of each bracket half (8 slots × 108px, ~40px gap between cards)
const CONN_W = 24
const CARD_W = 184
const LINE = '#e5e7eb'
// 4 left rounds + final + 4 right rounds, each column CARD_W wide with CONN_W connectors
const BRACKET_WIDTH = 4 * (CARD_W + CONN_W) + CARD_W + 4 * (CONN_W + CARD_W)

// Pre-final rounds ordered outside → center; halfSize = matches per bracket half
const BRACKET_ROUNDS = [
  { name: 'Round of 32',   halfSize: 8, slotCount: 8 },
  { name: 'Round of 16',   halfSize: 4, slotCount: 4 },
  { name: 'Quarter-final', halfSize: 2, slotCount: 2 },
  { name: 'Semi-final',    halfSize: 1, slotCount: 1 },
]

function formatSlot(name: string | undefined): string {
  if (!name) return 'TBD'
  const simple = name.match(/^([123])([A-L])$/)
  if (simple) return `${simple[1]}. ${simple[2]}`
  const best3 = name.match(/^3\s+([A-L\/]+)$/)
  if (best3) return `3. ${best3[1]}`
  return name
}

function isPlaceholder(name: string | undefined): boolean {
  if (!name) return true
  return /^[123][A-L]$/.test(name) || /^3\s+[A-L\/]+$/.test(name) || name.includes('/')
}

function BracketMatchCell({ match }: { match: any }) {
  const isLive = match?.status === 'live'
  const isFinished =
    match?.status === 'finished' || match?.status === 'final' || match?.status === 'ft'
  const hasScore = match?.homeScore != null && match?.awayScore != null
  const hasPenalty = match?.penaltyHomeScore != null && match?.penaltyAwayScore != null
  const homeWins = isFinished && hasScore && (
    match.homeScore > match.awayScore ||
    (match.homeScore === match.awayScore && hasPenalty && match.penaltyHomeScore > match.penaltyAwayScore)
  )
  const awayWins = isFinished && hasScore && (
    match.awayScore > match.homeScore ||
    (match.homeScore === match.awayScore && hasPenalty && match.penaltyAwayScore > match.penaltyHomeScore)
  )
  const isDE = match?.home?.name === 'Germany' || match?.away?.name === 'Germany'
  const homePH = isPlaceholder(match?.home?.name)
  const awayPH = isPlaceholder(match?.away?.name)

  const TeamRow = ({
    team, score, winner, placeholder,
  }: { team: any; score: any; winner: boolean; placeholder: boolean }) => (
    <div className={`flex items-center gap-1.5 px-2 py-1.5 min-w-0 ${winner ? 'bg-blue-50' : ''}`}>
      {placeholder ? (
        <>
          <div className="w-6 h-4 bg-gray-100 rounded-sm border border-dashed border-gray-300 flex-shrink-0" />
          <span className="text-xs text-gray-400 truncate">{formatSlot(team?.name)}</span>
        </>
      ) : (
        <TeamBadge team={team ?? { name: 'TBD' }} size="sm" showName />
      )}
      {(isLive || isFinished) && hasScore && (
        <span className={`ml-auto font-bold text-xs tabular-nums flex-shrink-0 ${isLive ? 'text-red-600' : 'text-blue-700'}`}>
          {score}
        </span>
      )}
    </div>
  )

  return (
    <div
      className={`overflow-hidden rounded bg-white shadow-sm text-xs ${
        isLive ? 'ring-2 ring-red-400' : isDE ? 'border-2 border-black' : 'border border-gray-200'
      }`}
      style={{ width: CARD_W }}
    >
      <TeamRow team={match?.home} score={match?.homeScore} winner={homeWins} placeholder={homePH} />
      <div className="border-t border-gray-100" />
      <TeamRow team={match?.away} score={match?.awayScore} winner={awayWins} placeholder={awayPH} />
      {isLive ? (
        <div className="flex items-center gap-1 px-2 py-0.5 bg-red-50 border-t border-red-100">
          <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
          <span className="text-red-600 font-semibold text-xs">LIVE{match.time ? ` ${match.time}'` : ''}</span>
        </div>
      ) : match?.startTime ? (
        <div className="flex items-center justify-between px-2 py-0.5 border-t border-gray-100 text-gray-400">
          <span>{formatDateInBerlin(match.startTime)}</span>
          {isFinished
            ? <span className="text-blue-500 font-medium">{(hasPenalty || match?.hasExtraTime) ? 'AET' : 'FT'}</span>
            : <span>{formatTimeInBerlin(match.startTime)}</span>
          }
        </div>
      ) : null}
      {isFinished && hasPenalty && (
        <div className="px-2 py-0.5 border-t border-gray-100 text-center text-gray-400 text-xs">
          Pen. {match.penaltyHomeScore}:{match.penaltyAwayScore}
        </div>
      )}
    </div>
  )
}

function EmptyCell() {
  return (
    <div
      className="overflow-hidden rounded border border-dashed border-gray-200 bg-gray-50 opacity-25 text-xs"
      style={{ width: CARD_W }}
    >
      <div className="flex items-center gap-1.5 px-2 py-1.5">
        <div className="w-6 h-4 bg-gray-200 rounded-sm flex-shrink-0" />
        <span className="text-gray-300">TBD</span>
      </div>
      <div className="border-t border-gray-100" />
      <div className="flex items-center gap-1.5 px-2 py-1.5">
        <div className="w-6 h-4 bg-gray-200 rounded-sm flex-shrink-0" />
        <span className="text-gray-300">TBD</span>
      </div>
    </div>
  )
}

// Connector for the left half: more matches on left, fewer on right
// topY/botY lines go left→half, vertical bar at half, midY line goes half→right
function LeftConnector({ slotCount }: { slotCount: number }) {
  const half = CONN_W / 2
  if (slotCount <= 1) {
    // SF → Final: just a horizontal line at center
    return (
      <div style={{ width: CONN_W, height: TOTAL_H, position: 'relative', flexShrink: 0 }}>
        <div style={{ position: 'absolute', top: TOTAL_H / 2, left: 0, width: CONN_W, height: 1, background: LINE }} />
      </div>
    )
  }
  const pairCount = Math.floor(slotCount / 2)
  const slotH = TOTAL_H / slotCount
  return (
    <div style={{ width: CONN_W, height: TOTAL_H, position: 'relative', flexShrink: 0 }}>
      {Array.from({ length: pairCount }, (_, i) => {
        const topY = (2 * i + 0.5) * slotH
        const botY = (2 * i + 1.5) * slotH
        const midY = (topY + botY) / 2
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', top: topY, left: 0, width: half, height: 1, background: LINE }} />
            <div style={{ position: 'absolute', top: botY, left: 0, width: half, height: 1, background: LINE }} />
            <div style={{ position: 'absolute', top: topY, left: half, width: 1, height: botY - topY, background: LINE }} />
            <div style={{ position: 'absolute', top: midY, left: half, width: half, height: 1, background: LINE }} />
          </React.Fragment>
        )
      })}
    </div>
  )
}

// Connector for the right half: fewer matches on left, more on right (mirrored)
// midY line goes left→half, vertical bar at half, topY/botY lines go half→right
function RightConnector({ slotCount }: { slotCount: number }) {
  const half = CONN_W / 2
  if (slotCount <= 1) {
    return (
      <div style={{ width: CONN_W, height: TOTAL_H, position: 'relative', flexShrink: 0 }}>
        <div style={{ position: 'absolute', top: TOTAL_H / 2, left: 0, width: CONN_W, height: 1, background: LINE }} />
      </div>
    )
  }
  const pairCount = Math.floor(slotCount / 2)
  const slotH = TOTAL_H / slotCount
  return (
    <div style={{ width: CONN_W, height: TOTAL_H, position: 'relative', flexShrink: 0 }}>
      {Array.from({ length: pairCount }, (_, i) => {
        const topY = (2 * i + 0.5) * slotH
        const botY = (2 * i + 1.5) * slotH
        const midY = (topY + botY) / 2
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', top: topY, left: half, width: half, height: 1, background: LINE }} />
            <div style={{ position: 'absolute', top: botY, left: half, width: half, height: 1, background: LINE }} />
            <div style={{ position: 'absolute', top: topY, left: half, width: 1, height: botY - topY, background: LINE }} />
            <div style={{ position: 'absolute', top: midY, left: 0, width: half, height: 1, background: LINE }} />
          </React.Fragment>
        )
      })}
    </div>
  )
}

function RoundColumn({ matches, slotCount }: { matches: any[]; slotCount: number }) {
  const slotH = TOTAL_H / slotCount
  return (
    <div style={{ height: TOTAL_H, width: CARD_W, flexShrink: 0 }}>
      {Array.from({ length: slotCount }, (_, i) => (
        <div key={i} style={{ height: slotH }} className="flex items-center justify-center">
          {matches[i] ? <BracketMatchCell match={matches[i]} /> : <EmptyCell />}
        </div>
      ))}
    </div>
  )
}

export default function KoPage() {
  const { data, error } = useSWR('/api/bracket', fetcher, { refreshInterval: 60000 })
  const apiRounds: any[] = data?.rounds ?? []

  function getMatches(name: string): any[] {
    return apiRounds.find((r: any) => r.name === name)?.matches ?? []
  }

  const thirdPlace = apiRounds.find((r: any) => {
    const n = r?.name?.toLowerCase() ?? ''
    return n.includes('third') || n.includes('3rd') || n.includes('platz')
  })

  const rightRounds = [...BRACKET_ROUNDS].reverse()

  const mainRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    const el = mainRef.current
    if (!el) return
    const update = () => setScale(Math.min(1, el.clientWidth / BRACKET_WIDTH))
    const obs = new ResizeObserver(update)
    obs.observe(el)
    update()
    return () => obs.disconnect()
  }, [])

  return (
    <div className="min-h-screen p-4 md:p-6 bg-white flex flex-col">
      <header className="flex items-center justify-between mb-4 md:mb-6">
        <div className="flex-1" />
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 flex-1 text-center whitespace-nowrap">
          FIFA World Cup 2026 – K.O. Phase
        </h1>
        <div className="flex-1 flex justify-end">
          <div className="text-xs md:text-sm text-gray-600">
            {data?.lastUpdated ? formatTimeInBerlin(data.lastUpdated) : '—'}
          </div>
        </div>
      </header>

      <main className="flex-1" ref={mainRef}>
        <div style={{ zoom: scale, width: BRACKET_WIDTH, paddingBottom: 24 }}>
          {/* Round labels */}
          <div className="flex mb-3">
            {BRACKET_ROUNDS.map((r, i) => (
              <React.Fragment key={`lh-${i}`}>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider text-center" style={{ width: CARD_W, flexShrink: 0 }}>
                  {r.name}
                </div>
                <div style={{ width: CONN_W, flexShrink: 0 }} />
              </React.Fragment>
            ))}
            <div className="text-xs font-semibold text-gray-900 uppercase tracking-wider text-center" style={{ width: CARD_W, flexShrink: 0 }}>
              Final
            </div>
            {rightRounds.map((r, i) => (
              <React.Fragment key={`rh-${i}`}>
                <div style={{ width: CONN_W, flexShrink: 0 }} />
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider text-center" style={{ width: CARD_W, flexShrink: 0 }}>
                  {r.name}
                </div>
              </React.Fragment>
            ))}
          </div>

          {/* Bracket */}
          <div className="flex">
            {/* Left half: R32 → R16 → QF → SF → (connector to Final) */}
            {BRACKET_ROUNDS.map((r, i) => (
              <React.Fragment key={`l-${i}`}>
                <RoundColumn
                  matches={getMatches(r.name).slice(0, r.halfSize)}
                  slotCount={r.slotCount}
                />
                <LeftConnector slotCount={r.slotCount} />
              </React.Fragment>
            ))}

            {/* Final in the center */}
            <RoundColumn matches={getMatches('Final').slice(0, 1)} slotCount={1} />

            {/* Right half: (connector from Final) → SF → QF → R16 → R32 */}
            {rightRounds.map((r, i) => (
              <React.Fragment key={`r-${i}`}>
                <RightConnector slotCount={r.slotCount} />
                <RoundColumn
                  matches={getMatches(r.name).slice(r.halfSize)}
                  slotCount={r.slotCount}
                />
              </React.Fragment>
            ))}
          </div>

          {/* Third place play-off */}
          {thirdPlace && (
            <div className="mt-10">
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                {thirdPlace.name ?? 'Third Place'}
              </div>
              {thirdPlace.matches?.[0]
                ? <BracketMatchCell match={thirdPlace.matches[0]} />
                : <EmptyCell />
              }
            </div>
          )}
        </div>
      </main>

      {error && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          Fehler beim Laden der K.O.-Phase
        </div>
      )}

      <footer className="mt-4 text-center text-sm text-gray-600">
        <p>© Philip Czaja - 2026</p>
      </footer>
    </div>
  )
}
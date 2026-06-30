import React from 'react'
import TeamBadge from './TeamBadge'
import LiveBadge from './LiveBadge'
import { formatDateInBerlin, formatTimeInBerlin } from '../utils/time'

export default function MatchCard({ 
  match, 
  variant = 'compact',
  compact = false
}: { 
  match: any
  variant?: 'compact' | 'featured'
  compact?: boolean
}) {
  const isLive = match?.status === 'live' || match?.status === 'in_progress'
  const isFinished = match?.status === 'final' || match?.status === 'finished' || match?.status === 'ft'
  const isUpcoming = !isLive && !isFinished
    const isGermanyMatch = match?.home?.name === 'Germany' || match?.away?.name === 'Germany'

  // Dynamic styling based on status
  const bgClass = isFinished ? 'bg-blue-50' : 'bg-white'
    const borderClass = [
        isLive ? 'ring-2 ring-red-400' : isFinished ? 'border-l-4 border-l-blue-600' : '',
        isGermanyMatch ? 'border-2 border-black' : '',
    ].filter(Boolean).join(' ')
  const opacityClass = isUpcoming ? 'opacity-60' : ''

  // Grid compact variant (4 columns on 1920x1080)
  if (compact) {
      // Format date in Europe/Berlin (CEST/CET) regardless of client TZ
      const matchDate = match.startTime ? formatDateInBerlin(match.startTime) : '—'

    return (
        <div
            className={`p-2 md:p-3 rounded-lg ${bgClass} shadow-md border ${borderClass} ${opacityClass} transition-opacity flex flex-col gap-1.5`}>
            {/* Match info horizontal */}
            <div className="flex items-center justify-between gap-1.5">
                {/* Home Team */}
                <div className="flex items-center gap-1 flex-1 min-w-0">
                    <TeamBadge team={match.home} size="sm" showName={true}/>
                </div>

                {/* Scores */}
                <div className="flex flex-col items-center whitespace-nowrap">
                    <div className="flex items-center gap-0.5">
                        <div className={`text-xs md:text-sm font-bold ${isFinished ? 'text-blue-700' : ''}`}>
                            {match.homeScore ?? '-'}
                        </div>
                        <div className="text-gray-400 text-xs">:</div>
                        <div className={`text-xs md:text-sm font-bold ${isFinished ? 'text-blue-700' : ''}`}>
                            {match.awayScore ?? '-'}
                        </div>
                    </div>
                    {isFinished && match.penaltyHomeScore != null && (
                        <div className="text-[10px] text-gray-500 leading-none">
                            ({match.penaltyHomeScore}:{match.penaltyAwayScore} after penalties)
                        </div>
                    )}
                </div>

                {/* Away Team */}
                <div className="flex items-center gap-1 flex-1 min-w-0 justify-end">
                    <TeamBadge team={match.away} size="sm" showName={true}/>
                </div>
        </div>

            {/* Status/Time/Date below */}
            <div className="flex items-center justify-between gap-1.5 text-xs text-gray-600 border-t pt-1">
                <span className="truncate text-xs">{match.group ? `Group: ${match.group}` : (match.round ?? '—')}</span>
                <span className="whitespace-nowrap text-xs font-medium">{matchDate}</span>
          {isLive ? (
              <div className="flex items-center gap-0.5 whitespace-nowrap text-red-600 font-semibold">
                  <div className="w-1 h-1 bg-red-600 rounded-full animate-pulse"></div>
                  <span className="text-xs">LIVE{match.time ? ` ${match.time}′` : ''}</span>
            </div>
          ) : (
              <span className="whitespace-nowrap text-xs">{match.time ?? formatTimeInBerlin(match.startTime) ?? '—'}</span>
          )}
        </div>
      </div>
    )
  }

  if (variant === 'featured') {
    return (
      <div className={`p-6 rounded-lg ${bgClass} shadow-md border ${borderClass} ${opacityClass}`}>
        <div className="flex items-center justify-between">
          <TeamBadge team={match.home} />
          <div className="text-6xl font-extrabold">
            {match.homeScore ?? '-'}<span className="mx-4">:</span>{match.awayScore ?? '-'}
          </div>
          <TeamBadge team={match.away} />
            <div className="text-right">
            {isLive ? <LiveBadge /> : <div className="text-sm text-gray-500">{match.time ?? formatTimeInBerlin(match.startTime) ?? ''}</div>}
          </div>
        </div>
      </div>
    )
  }

  // Compact variant (for chronological list view)
  return (
    <div className={`p-4 rounded-lg ${bgClass} shadow-sm border ${borderClass} ${opacityClass} transition-opacity`}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <TeamBadge team={match.home} />
          <div className={`text-lg font-semibold ${isFinished ? 'text-blue-700' : ''}`}>
            {match.homeScore ?? '-'}
          </div>
        </div>

        <div className="text-sm text-gray-500">vs</div>

        <div className="flex items-center gap-3 flex-1">
          <div className={`text-lg font-semibold ${isFinished ? 'text-blue-700' : ''}`}>
            {match.awayScore ?? '-'}
          </div>
          <TeamBadge team={match.away} />
        </div>

        <div className="flex items-center gap-3 whitespace-nowrap">
          {isLive && <LiveBadge />}
            <div
                className="text-sm text-gray-500">{isLive ? (match.time ? `${match.time}′` : '') : (match.time ?? formatTimeInBerlin(match.startTime) ?? '')}</div>
        </div>
      </div>
    </div>
  )
}


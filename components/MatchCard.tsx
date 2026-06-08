import React from 'react'
import TeamBadge from './TeamBadge'
import LiveBadge from './LiveBadge'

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

  // Dynamic styling based on status
  const bgClass = isFinished ? 'bg-blue-50' : 'bg-white'
  const borderClass = isLive ? 'ring-2 ring-red-400' : isFinished ? 'border-l-4 border-l-blue-600' : ''
  const opacityClass = isUpcoming ? 'opacity-60' : ''

  // Grid compact variant (4 columns on 1920x1080)
  if (compact) {
    return (
      <div className={`p-4 rounded-lg ${bgClass} shadow-md border ${borderClass} ${opacityClass} transition-opacity flex flex-col items-center justify-center gap-3`}>
        {/* Home Team */}
        <div className="flex flex-col items-center gap-2">
          <TeamBadge team={match.home} size="md" />
          <div className="text-xs text-gray-600 text-center truncate w-full max-w-[120px]">{match.home?.name}</div>
        </div>

        {/* Score */}
        <div className="flex items-center gap-3 my-2">
          <div className={`text-2xl font-extrabold ${isFinished ? 'text-blue-700' : ''}`}>
            {match.homeScore ?? '-'}
          </div>
          <div className="text-gray-400">:</div>
          <div className={`text-2xl font-extrabold ${isFinished ? 'text-blue-700' : ''}`}>
            {match.awayScore ?? '-'}
          </div>
        </div>

        {/* Away Team */}
        <div className="flex flex-col items-center gap-2">
          <TeamBadge team={match.away} size="md" />
          <div className="text-xs text-gray-600 text-center truncate w-full max-w-[120px]">{match.away?.name}</div>
        </div>

        {/* Status/Time */}
        <div className="text-xs text-gray-500 mt-2">
          {isLive ? (
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span>LIVE</span>
            </div>
          ) : (
            <span>{match.time ?? match.startTime ?? '—'}</span>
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
            {isLive ? <LiveBadge /> : <div className="text-sm text-gray-500">{match.time ?? match.startTime ?? ''}</div>}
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
          <div className="text-sm text-gray-500">{match.time ?? match.startTime ?? ''}</div>
        </div>
      </div>
    </div>
  )
}


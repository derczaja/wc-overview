import React from 'react'
import TeamBadge from './TeamBadge'
import LiveBadge from './LiveBadge'

export default function MatchCard({ match, variant = 'compact' }: { match: any, variant?: 'compact' | 'featured' }) {
  const isLive = match?.status === 'live' || match?.status === 'in_progress'
  const isFinished = match?.status === 'final' || match?.status === 'finished' || match?.status === 'ft'
  const isUpcoming = !isLive && !isFinished

  // Dynamic styling based on status
  const bgClass = isFinished ? 'bg-blue-50' : 'bg-white'
  const borderClass = isLive ? 'ring-2 ring-red-400' : isFinished ? 'border-l-4 border-l-blue-600' : ''
  const opacityClass = isUpcoming ? 'opacity-60' : ''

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


import React from 'react'
import useSWR from 'swr'
import MatchCard from '../components/MatchCard'

const fetcher = (url: string) => fetch(url).then(res => res.json())

export default function GamesPage() {
  const { data, error } = useSWR('/api/matches', fetcher, { refreshInterval: 60000 })

  // New data shape: { matches: [], lastUpdated }
  const allMatches = data?.matches ?? []

  // Sort & limit: Live first, then finished, then upcoming
  // Limit total to ~12 to fit on 1920x1080 (4 cols x 3 rows)
  const sortedMatches = React.useMemo(() => {
    const live = allMatches.filter((m: any) => m.status === 'live')
    const finished = allMatches.filter((m: any) => m.status === 'finished')
    const upcoming = allMatches.filter((m: any) => m.status === 'scheduled')

    // Prioritize: live, finished, upcoming
    let result = [...live, ...finished]
    
    // Only add upcoming if space available
    const remainingSlots = 12 - result.length
    if (remainingSlots > 0) {
      result.push(...upcoming.slice(0, remainingSlots))
    }

    return result.slice(0, 12)
  }, [allMatches])

  return (
    <div className="min-h-screen p-6 bg-white">
      <header className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Games</h1>
        <div className="text-sm text-gray-600">Last updated: {data?.lastUpdated ? new Date(data.lastUpdated).toLocaleTimeString() : '—'}</div>
      </header>

      <main>
        {sortedMatches.length > 0 ? (
          <div className="grid grid-cols-4 gap-4">
            {sortedMatches.map((m: any) => (
              <MatchCard key={m.id} match={m} compact={true} />
            ))}
          </div>
        ) : (
          <div className="p-8 bg-gray-50 rounded-lg text-center text-gray-600">
            No matches available
          </div>
        )}
      </main>

      {error && <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">Failed to load data</div>}
    </div>
  )
}


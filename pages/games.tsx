import React from 'react'
import useSWR from 'swr'
import MatchCard from '../components/MatchCard'

const fetcher = (url: string) => fetch(url).then(res => res.json())

export default function GamesPage() {
  const { data, error } = useSWR('/api/matches', fetcher, { refreshInterval: 60000 })

  // New data shape: { matches: [], lastUpdated }
  const allMatches = data?.matches ?? []

  // Sort & limit: Live first, then finished, then upcoming
    // Limit total to ~36 to fit max 10 rows x 4 cols on 1920x1080
  const sortedMatches = React.useMemo(() => {
    const live = allMatches.filter((m: any) => m.status === 'live')
    const finished = allMatches.filter((m: any) => m.status === 'finished')
    const upcoming = allMatches.filter((m: any) => m.status === 'scheduled')

    // Prioritize: live, finished, upcoming
    let result = [...live, ...finished]
    
    // Only add upcoming if space available
      const remainingSlots = 36 - result.length
    if (remainingSlots > 0) {
      result.push(...upcoming.slice(0, remainingSlots))
    }

      return result.slice(0, 36)
  }, [allMatches])

    // Group matches by date
    const matchesByDate = React.useMemo(() => {
        const groups: Record<string, any[]> = {}

        sortedMatches.forEach((match: any) => {
            const dateKey = match.startTime
                ? new Date(match.startTime).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric'
                })
                : 'Unknown Date'

            if (!groups[dateKey]) {
                groups[dateKey] = []
            }
            groups[dateKey].push(match)
        })

        return groups
    }, [sortedMatches])

    const dateGroups = Object.entries(matchesByDate)

  return (
      <div className="min-h-screen p-4 md:p-6 bg-white flex flex-col">
          <header className="flex items-center justify-between mb-4 md:mb-6">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">World Cup 2026 - Games</h1>
              <div className="text-xs md:text-sm text-gray-600">Last
                  updated: {data?.lastUpdated ? new Date(data.lastUpdated).toLocaleTimeString() : '—'}</div>
      </header>

          <main className="flex-1">
              {dateGroups.length > 0 ? (
                  <div className="space-y-4 md:space-y-6">
                      {dateGroups.map(([dateKey, matches]) => (
                          <div key={dateKey}
                               className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-3 auto-rows-max">
                              {matches.map((m: any) => (
                                  <MatchCard key={m.id} match={m} compact={true}/>
                              ))}
                          </div>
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


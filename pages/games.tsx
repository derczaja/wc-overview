import React from 'react'
import useSWR from 'swr'
import MatchCard from '../components/MatchCard'
import { formatDateInBerlin, formatTimeInBerlin } from '../utils/time'

const fetcher = (url: string) => fetch(url).then(res => res.json())

export default function GamesPage() {
  const { data, error } = useSWR('/api/matches', fetcher, { refreshInterval: 60000 })

  // New data shape: { matches: [], lastUpdated }
  const allMatches = data?.matches ?? []

    // Sort & limit: Live first, then finished, then upcoming
    // Limit to max 10 rows total (each day can span multiple rows if >4 games)
    const sortedMatches = React.useMemo(() => {
        const live = allMatches.filter((m: any) => m.status === 'live')
        const finished = allMatches.filter((m: any) => m.status === 'finished')
        const upcoming = allMatches.filter((m: any) => m.status === 'scheduled')

        // Prioritize: live, finished, upcoming
        let result = [...live, ...finished]

        // Only add upcoming if space available
        const remainingSlots = 40 - result.length
        if (remainingSlots > 0) {
            result.push(...upcoming.slice(0, remainingSlots))
        }

        return result.slice(0, 40)
    }, [allMatches])

    // Group matches by date and limit total to 10 rows (each day takes ceil(matches/4) rows)
    const matchesByDate = React.useMemo(() => {
        const groups: Record<string, any[]> = {}
        let totalRows = 0
        const maxRows = 10

        sortedMatches.forEach((match: any) => {
            const dateKey = match.startTime ? formatDateInBerlin(match.startTime) : 'Unknown Date'

            if (!groups[dateKey]) {
                groups[dateKey] = []
            }

            // Add match to its date group
            groups[dateKey].push(match)

            // Recalculate total rows
            totalRows = Object.values(groups).reduce((sum, matches) => {
                return sum + Math.ceil(matches.length / 4)
            }, 0)

            // If we've exceeded max rows, remove this match and this date group if it was just added
            if (totalRows > maxRows) {
                groups[dateKey].pop()
                if (groups[dateKey].length === 0) {
                    delete groups[dateKey]
                }
            }
        })

        return groups
    }, [sortedMatches])

    const dateGroups = Object.entries(matchesByDate)

  return (
      <div className="min-h-screen p-4 md:p-6 bg-white flex flex-col">
          <header className="flex items-center justify-between mb-4 md:mb-6">
              <div className="flex-1"></div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 flex-1 text-center">FIFA World Cup 2026</h1>
              <div className="flex-1 flex justify-end">
                  <div className="text-xs md:text-sm text-gray-600">Last
                      updated: {data?.lastUpdated ? formatTimeInBerlin(data.lastUpdated) : '—'}</div>
              </div>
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
              Match data is loading ...
          </div>
        )}

          </main>

          {error && <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">Failed to load
              data</div>}

          <footer className="mt-8 text-center text-sm text-gray-600">
              <p>© Philip Czaja - 2026</p>
          </footer>
      </div>
  )
}


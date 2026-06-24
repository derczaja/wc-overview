import React from 'react'
import useSWR from 'swr'
import MatchCard from '../components/MatchCard'
import { formatDateInBerlin, formatTimeInBerlin } from '../utils/time'

const fetcher = (url: string) => fetch(url).then(res => res.json())

export default function GamesPage() {
  const { data, error } = useSWR('/api/matches', fetcher, { refreshInterval: 60000 })

  // New data shape: { matches: [], lastUpdated }
  const allMatches = data?.matches ?? []

    // Build display: up to 7 rows of recent past days, today's days, remaining rows for future days.
    // Rows are counted per day-group (a day with 3 games still occupies 1 row in a 4-col grid).
    const sortedMatches = React.useMemo(() => {
        const berlinDateFmt = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Europe/Berlin',
            year: 'numeric', month: '2-digit', day: '2-digit',
        })
        const getBerlinDate = (d: string | Date) => berlinDateFmt.format(new Date(d as string))
        const berlinToday = getBerlinDate(new Date())

        // Group all matches by YYYY-MM-DD Berlin date (allMatches already sorted chronologically)
        const byDate = new Map<string, any[]>()
        for (const m of allMatches) {
            if (!m.startTime) continue
            const d = getBerlinDate(m.startTime)
            if (!byDate.has(d)) byDate.set(d, [])
            byDate.get(d)!.push(m)
        }

        const todayGames = byDate.get(berlinToday) ?? []
        const todayRows = Math.ceil(todayGames.length / 4) || 0

        // Past: newest-first, up to min(7, 10-todayRows) rows
        const pastDates = [...byDate.keys()].filter(d => d < berlinToday).sort()
        let pastBudget = Math.min(7, 10 - todayRows)
        const pastGames: any[] = []
        for (let i = pastDates.length - 1; i >= 0 && pastBudget > 0; i--) {
            const games = byDate.get(pastDates[i])!
            const rows = Math.ceil(games.length / 4)
            if (rows <= pastBudget) {
                pastGames.unshift(...games)
                pastBudget -= rows
            }
        }
        const pastRowsUsed = Math.min(7, 10 - todayRows) - pastBudget

        // Future: oldest-first, fill remaining rows
        const futureDates = [...byDate.keys()].filter(d => d > berlinToday).sort()
        let futureBudget = 10 - todayRows - pastRowsUsed
        const futureGames: any[] = []
        for (const d of futureDates) {
            if (futureBudget <= 0) break
            const games = byDate.get(d)!
            const rows = Math.ceil(games.length / 4)
            if (rows <= futureBudget) {
                futureGames.push(...games)
                futureBudget -= rows
            }
        }

        return [...pastGames, ...todayGames, ...futureGames]
    }, [allMatches])

    // Group matches by display date label (sortedMatches already respects the 10-row limit)
    const matchesByDate = React.useMemo(() => {
        const groups: Record<string, any[]> = {}
        for (const match of sortedMatches) {
            const dateKey = match.startTime ? formatDateInBerlin(match.startTime) : 'Unknown Date'
            if (!groups[dateKey]) groups[dateKey] = []
            groups[dateKey].push(match)
        }
        return groups
    }, [sortedMatches])

    const dateGroups = Object.entries(matchesByDate)

  return (
      <div className="min-h-screen p-4 md:p-6 bg-white flex flex-col">
          <header className="flex items-center justify-between mb-4 md:mb-6">
              <div className="flex-1"></div>
              <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-gray-900 flex-1 text-center whitespace-nowrap">FIFA World Cup 2026 – Group Phase</h1>
              <div className="flex-1 flex justify-end">
                  <div className="text-xs md:text-sm text-gray-600">Last
                      updated: {data?.lastUpdated ? formatTimeInBerlin(data.lastUpdated) : '—'}</div>
              </div>
          </header>

          <main>
              {dateGroups.length > 0 ? (
                  <div className="space-y-3 md:space-y-5">
                      {dateGroups.map(([dateKey, matches]) => (
                          <div key={dateKey}
                               className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-2.5 auto-rows-max">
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

          <footer className="mt-4 text-center text-sm text-gray-600">
              <p>© Philip Czaja - 2026</p>
          </footer>
      </div>
  )
}


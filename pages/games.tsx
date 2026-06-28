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
        const getDisplayKey = (m: any) => m.round ?? (m.startTime ? getBerlinDate(m.startTime) : 'Unknown')

        // Build complete display groups (KO rounds span multiple dates → one group)
        const allGroups = new Map<string, { games: any[], minDate: string }>()
        for (const m of allMatches) {
            if (!m.startTime) continue
            const key = getDisplayKey(m)
            const date = getBerlinDate(m.startTime)
            if (!allGroups.has(key)) allGroups.set(key, { games: [], minDate: date })
            const g = allGroups.get(key)!
            g.games.push(m)
            if (date < g.minDate) g.minDate = date
        }

        // A group is "today" if it has any game on today's date
        const todayDisplayKeys = new Set(
            allMatches.filter(m => m.startTime && getBerlinDate(m.startTime) === berlinToday).map(getDisplayKey)
        )

        const pastGroups: [string, any[]][] = []
        const todayGroups: [string, any[]][] = []
        const futureGroups: [string, any[]][] = []
        for (const [key, { games, minDate }] of allGroups) {
            if (todayDisplayKeys.has(key)) todayGroups.push([key, games])
            else if (minDate < berlinToday) pastGroups.push([key, games])
            else futureGroups.push([key, games])
        }
        pastGroups.sort((a, b) => allGroups.get(a[0])!.minDate.localeCompare(allGroups.get(b[0])!.minDate))
        futureGroups.sort((a, b) => allGroups.get(a[0])!.minDate.localeCompare(allGroups.get(b[0])!.minDate))

        const todayGames = todayGroups.flatMap(([, g]) => g)

        // Past: newest-first, always up to 7 rows so today lands on row 8
        let pastBudget = 7
        const pastGames: any[] = []
        for (let i = pastGroups.length - 1; i >= 0 && pastBudget > 0; i--) {
            const games = pastGroups[i][1]
            const rows = Math.ceil(games.length / 4)
            if (rows <= pastBudget) {
                pastGames.unshift(...games)
                pastBudget -= rows
            }
        }
        const pastRowsUsed = 7 - pastBudget

        // Today's block fills rows 8+, truncated to fit within 10 total rows
        const todayFutureBudget = 10 - pastRowsUsed
        const todayRowsToShow = Math.min(Math.ceil(todayGames.length / 4), todayFutureBudget)
        const todayGamesToShow = todayGames.slice(0, todayRowsToShow * 4)
        const todayRowsUsed = Math.ceil(todayGamesToShow.length / 4) || 0

        // Future: oldest-first, fill remaining rows to always reach 10 total
        let futureBudget = todayFutureBudget - todayRowsUsed
        const futureGames: any[] = []
        for (const [, games] of futureGroups) {
            if (futureBudget <= 0) break
            const rows = Math.ceil(games.length / 4)
            if (rows <= futureBudget) {
                futureGames.push(...games)
                futureBudget -= rows
            }
        }

        return [...pastGames, ...todayGamesToShow, ...futureGames]
    }, [allMatches])

    // Group matches by display label: knockout rounds group by round name, group phase by date
    const matchesByDate = React.useMemo(() => {
        const groups: Record<string, any[]> = {}
        for (const match of sortedMatches) {
            const key = match.round
                ? match.round
                : (match.startTime ? formatDateInBerlin(match.startTime) : 'Unknown Date')
            if (!groups[key]) groups[key] = []
            groups[key].push(match)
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


import React from 'react'
import useSWR from 'swr'
import GroupTable from '../components/GroupTable'
import {formatTimeInBerlin} from '../utils/time'

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function GroupsPage(){
  const { data, error } = useSWR('/api/standings', fetcher, { refreshInterval: 120000 })
    const {data: matchData} = useSWR('/api/matches', fetcher, {refreshInterval: 60000})
  const groups = data?.groups ?? []

    const liveTeams = React.useMemo(() => {
        const names = new Set<string>()
        for (const m of matchData?.matches ?? []) {
            if (m.status === 'live') {
                if (m.home?.name) names.add(m.home.name)
                if (m.away?.name) names.add(m.away.name)
            }
        }
        return names
    }, [matchData])

  return (
      <div className="min-h-screen p-4 md:p-6 bg-white flex flex-col">
          <header className="flex items-center justify-between mb-4 md:mb-6">
              <div className="flex-1"></div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 flex-1 text-center">FIFA World Cup 2026 -
                  Groups</h1>
              <div className="flex-1 flex justify-end">
                  <div className="text-xs md:text-sm text-gray-600">Last
                      updated: {data?.lastUpdated ? formatTimeInBerlin(data.lastUpdated) : '—'}</div>
              </div>
      </header>
          <main className="flex-1 flex flex-col justify-center">
              {groups.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                      {groups.map((g: any, i: number) => (
                          <GroupTable key={i} group={g} liveTeams={liveTeams}/>
                      ))}
                  </div>
              ) : (
                  <div className="p-8 bg-gray-50 rounded-lg text-center text-gray-600">
                      Group data is loading...
                  </div>
              )}

          </main>
          {error && <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">Failed to load
              standings</div>}

          <footer className="mt-8 text-center text-sm text-gray-600">
              <div className="mb-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-gray-400">
                  <span><b>MP</b> = Matches Played</span>
                  <span><b>W</b> = Wins</span>
                  <span><b>D</b> = Draws</span>
                  <span><b>L</b> = Losses</span>
                  <span><b>GF</b> = Goals For</span>
                  <span><b>GA</b> = Goals Against</span>
                  <span><b>GD</b> = Goal Difference</span>
                  <span><b>PTS</b> = Points</span>
              </div>
              <p>© Philip Czaja - 2026</p>
          </footer>
      </div>
  )
}


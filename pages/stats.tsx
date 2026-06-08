import React from 'react'
import useSWR from 'swr'

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function StatsPage(){
  const { data, error } = useSWR('/api/stats', fetcher, { refreshInterval: 180000 })

  return (
    <div className="min-h-screen p-6">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-4xl font-bold">Stats</h1>
      </header>
      <main className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-white rounded shadow-sm">
          <h3 className="text-lg font-semibold">Total matches</h3>
          <div className="text-3xl font-bold">{data?.totalMatches ?? '—'}</div>
        </div>
        <div className="p-6 bg-white rounded shadow-sm">
          <h3 className="text-lg font-semibold">Total goals</h3>
          <div className="text-3xl font-bold">{data?.totalGoals ?? '—'}</div>
        </div>
        <div className="p-6 bg-white rounded shadow-sm">
          <h3 className="text-lg font-semibold">Top scorer</h3>
          <div className="text-xl">{data?.topScorers?.[0]?.name ?? '—'}</div>
        </div>
      </main>
      {error && <div className="mt-6 text-red-600">Failed to load stats</div>}
    </div>
  )
}


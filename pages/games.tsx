import React from 'react'
import useSWR from 'swr'
import MatchCard from '../components/MatchCard'

const fetcher = (url: string) => fetch(url).then(res => res.json())

export default function GamesPage() {
  const { data, error } = useSWR('/api/matches', fetcher, { refreshInterval: 60000 })

  // New data shape: { matches: [], lastUpdated }
  const matches = data?.matches ?? []

  return (
    <div className="min-h-screen p-6">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-4xl font-bold">Games</h1>
        <div className="text-sm text-gray-600">Last updated: {data?.lastUpdated ?? '—'}</div>
      </header>

      <main className="max-w-3xl mx-auto">
        <div className="space-y-3">
          {matches.length > 0 ? (
            matches.map((m: any) => (
              <MatchCard key={m.id} match={m} />
            ))
          ) : (
            <div className="p-6 bg-subtle rounded-lg text-center">No matches available</div>
          )}
        </div>
      </main>

      {error && <div className="mt-6 text-red-600">Failed to load data</div>}
    </div>
  )
}


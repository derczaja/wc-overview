import React from 'react'
import useSWR from 'swr'

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function KnockoutPage(){
  const { data, error } = useSWR('/api/bracket', fetcher, { refreshInterval: 180000 })
  const rounds = data?.rounds ?? []

  return (
    <div className="min-h-screen p-6">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-4xl font-bold">Knockout</h1>
      </header>
      <main>
        {rounds.length === 0 ? (
          <p className="text-gray-600">Knockout bracket is not available yet.</p>
        ) : (
          <div className="space-y-6">
            {rounds.map((r: any, i: number) => (
              <div key={i} className="p-4 bg-white rounded shadow-sm">
                <h3 className="font-semibold">{r.name}</h3>
                {/* minimal listing of matches */}
                <div className="mt-2">
                  {r.matches?.map((m: any, j: number) => (
                    <div key={j} className="flex justify-between py-2">
                      <div>{m.home?.name} {m.homeScore ?? ''}</div>
                      <div>{m.awayScore ?? ''} {m.away?.name}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      {error && <div className="mt-6 text-red-600">Failed to load bracket</div>}
    </div>
  )
}


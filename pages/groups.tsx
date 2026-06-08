import React from 'react'
import useSWR from 'swr'
import GroupTable from '../components/GroupTable'

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function GroupsPage(){
  const { data, error } = useSWR('/api/standings', fetcher, { refreshInterval: 120000 })
  const groups = data?.groups ?? []

  return (
    <div className="min-h-screen p-6">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-4xl font-bold">Groups</h1>
      </header>
      <main className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {groups.map((g: any, i: number) => (
          <GroupTable key={i} group={g} />
        ))}
        {groups.length === 0 && <p className="text-gray-600">No group data available</p>}
      </main>
      {error && <div className="mt-6 text-red-600">Failed to load standings</div>}
    </div>
  )
}


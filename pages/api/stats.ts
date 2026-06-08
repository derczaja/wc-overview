import type { NextApiRequest, NextApiResponse } from 'next'

async function fetchWithFallback(path: string, base: string) {
  try {
    const res = await fetch(`${base}${path}`)
    if (!res.ok) throw new Error('upstream fetch failed')
    return await res.json()
  } catch (e) {
    return null
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const BASE = (process.env.WORLD_CUP_API_BASE as string) || 'https://worldcup26.ir'
  const upstreamPaths = ['/stats', '/api/stats']
  let data = null
  for (const p of upstreamPaths) {
    data = await fetchWithFallback(p, BASE)
    if (data) break
  }
  if (!data) {
    data = {
      lastUpdated: new Date().toISOString(),
      totalMatches: 12,
      totalGoals: 34,
      topScorers: [
        { name: 'Player A', team: 'Team A', goals: 4 }
      ]
    }
  }
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=60')
  res.status(200).json(data)
}


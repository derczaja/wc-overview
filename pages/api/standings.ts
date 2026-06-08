import type { NextApiRequest, NextApiResponse } from 'next'
import { getFlagUrl } from '../../utils/flags'

const BASE = process.env.WORLD_CUP_API_BASE || 'https://worldcup26.ir'

async function tryFetch(path: string) {
  try {
    const res = await fetch(`${BASE}${path}`)
    if (!res.ok) return null
    return await res.json()
  } catch (e) {
    return null
  }
}

function normalizeStandings(raw: any) {
  if (!raw) return { lastUpdated: new Date().toISOString(), groups: [] }
  // If raw already contains groups
  if (raw.groups) {
    return raw
  }
  // If raw is an array of groups
  if (Array.isArray(raw)) {
    return { lastUpdated: new Date().toISOString(), groups: raw }
  }
  // If upstream has standings property
  if (raw.standings) return { lastUpdated: new Date().toISOString(), groups: raw.standings }

  // fallback simple structure
  return {
    lastUpdated: new Date().toISOString(),
    groups: [
      {
        name: 'Group A',
        table: [
          { team: 'Team A', played: 1, wins: 1, draws: 0, losses: 0, gf: 2, ga: 0, gd: 2, points: 3 }
        ]
      }
    ]
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const upstreamPaths = ['/api/standings', '/standings', '/api/v1/standings']
  let raw = null
  for (const p of upstreamPaths) {
    raw = await tryFetch(p)
    if (raw) break
  }

  const normalized = normalizeStandings(raw)

  // Enrich team rows with flagUrl where possible
  normalized.groups = (normalized.groups || []).map((g: any) => ({
    ...g,
    table: (g.table || []).map((t: any) => ({
      ...t,
      flagUrl: getFlagUrl({ name: t.team, iso2: t.iso2 || t.code })
    }))
  }))

  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=60')
  res.status(200).json(normalized)
}


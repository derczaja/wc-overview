import { teamsByName } from './teams'

export const isoOverrides: Record<string, string> = {
  'England': 'gb-eng',
  'Wales': 'gb-wls',
  'Scotland': 'gb-sct',
  'Northern Ireland': 'gb-nir',
  'USA': 'us',
  'United States': 'us',
  'South Korea': 'kr',
  'North Korea': 'kp',
  'Ivory Coast': 'ci',
}

export function countryNameToIso(name: string | undefined) {
  if (!name) return null
  
  const cleanName = name.trim().toLowerCase()
  
  // Try to find in teams database first
  const team = teamsByName[cleanName]
  if (team) return team.iso2
  
  // Try overrides
  for (const [key, val] of Object.entries(isoOverrides)) {
    if (key.toLowerCase() === cleanName) return val
  }
  
  // Crude fallback: take first two letters if it's 2 chars
  if (cleanName.length === 2) return cleanName.toLowerCase()
  
  return null
}

export function flagUrlFromIso(iso: string | null | undefined) {
  if (!iso) return null
  
  // Support regional codes like 'gb-eng', 'gb-wls' via wikimedia
  if (iso.includes('-')) {
    return `https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/${iso}.svg/320px-${iso}.svg.png`
  }
  
  // Standard country flags via flagcdn
  return `https://flagcdn.com/w320/${iso}.png`
}

export function getFlagUrl(team: any) {
  if (!team) return null
  
  // Already has flagUrl
  if (team.flagUrl) return team.flagUrl
  
  // Try to extract ISO from team object
  if (team.iso2) return flagUrlFromIso(team.iso2.toLowerCase())
  if (team.code && team.code.length === 2) return flagUrlFromIso(team.code.toLowerCase())
  
  // Try to match by name using our teams database
  const iso = countryNameToIso(team.name)
  if (iso) return flagUrlFromIso(iso)
  
  return null
}


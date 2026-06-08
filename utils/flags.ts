import { teamsByName } from './teams'

export const isoOverrides: Record<string, string> = {
  'USA': 'us',
  'United States': 'us',
    'US': 'us',
  'South Korea': 'kr',
    'Korea': 'kr',
    'Republic of Korea': 'kr',
  'North Korea': 'kp',
    'Democratic People\'s Republic of Korea': 'kp',
  'Ivory Coast': 'ci',
    'Côte d\'Ivoire': 'ci',
    'Czech Republic': 'cz',
    'Czechia': 'cz',
    'New Zealand': 'nz',
    'Ireland': 'ie',
    'Republic of Ireland': 'ie',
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

    // Try substring matching for partial names
    for (const [key, val] of Object.entries(isoOverrides)) {
        if (cleanName.includes(key.toLowerCase()) || key.toLowerCase().includes(cleanName)) {
            return val
        }
    }

    // Try substring matching in teams database
    for (const [teamKey, team] of Object.entries(teamsByName)) {
        if (cleanName.includes(teamKey) || teamKey.includes(cleanName)) {
            return team.iso2
        }
    }
  
  // Crude fallback: take first two letters if it's 2 chars
  if (cleanName.length === 2) return cleanName.toLowerCase()
  
  return null
}

export function getFlagUrl(team: any) {
  if (!team) return null

    // If team has explicit flagFile (from WC26_TEAMS), use it directly
    if (team.flagFile) {
        return `/flag-icons/${team.flagFile}`
    }
  
  // Try to extract ISO from team object
    let iso = null

    if (team.iso2) {
        iso = team.iso2.toLowerCase()
    } else if (team.code && team.code.length === 2) {
        iso = team.code.toLowerCase()
    } else {
        // Try to match by name
        iso = countryNameToIso(team.name)
    }

    if (!iso) return null

    // ONLY return local SVG files from public/flag-icons
    // Extract base country code (e.g., 'gb' from 'gb-eng')
    const baseIso = iso.split('-')[0]

    // Return only local path
    return `/flag-icons/${baseIso}.svg`
}


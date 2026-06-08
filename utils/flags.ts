export const isoOverrides: Record<string, string> = {
  'England': 'gb',
  'Wales': 'gb-wls',
  'Scotland': 'gb-sct',
  'Northern Ireland': 'gb-nir',
  'USA': 'us',
  'United States': 'us',
  'Ivory Coast': 'ci',
  'South Korea': 'kr',
  'North Korea': 'kp'
}

export function countryNameToIso(name: string | undefined) {
  if (!name) return null
  if (isoOverrides[name]) return isoOverrides[name]
  // crude fallback: take first word and lower-case two letters
  const cleaned = name.trim()
  // try to find a typical ISO from common names
  // best-effort: look for last two letters if name length 2
  if (cleaned.length === 2) return cleaned.toLowerCase()
  // fallback: return null
  return null
}

export function flagUrlFromIso(iso: string | null | undefined) {
  if (!iso) return null
  // support variants like 'gb-wls' -> use wikimedia or flagcdn (flagcdn supports regional codes differently)
  if (iso.includes('-')) {
    // use wikimedia for subregions
    return `https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/${iso}.svg/320px-${iso}.svg.png`
  }
  return `https://flagcdn.com/w320/${iso}.png`
}

export function getFlagUrl(team: any) {
  // team may have iso2, code, name
  if (!team) return null
  if (team.flagUrl) return team.flagUrl
  if (team.iso2) return flagUrlFromIso(team.iso2.toLowerCase())
  if (team.code && team.code.length === 2) return flagUrlFromIso(team.code.toLowerCase())
  const iso = countryNameToIso(team.name)
  if (iso) return flagUrlFromIso(iso)
  return null
}


// Complete mapping of World Cup 2026 teams
// Format: { name, iso2, group? }

export const WC26_TEAMS = [
  // CONFIRMED GROUP A
  { name: 'Germany', iso2: 'de', group: 'A' },
  { name: 'Spain', iso2: 'es', group: 'A' },
  { name: 'Japan', iso2: 'jp', group: 'A' },
  { name: 'Costa Rica', iso2: 'cr', group: 'A' },

  // CONFIRMED GROUP B
  { name: 'Argentina', iso2: 'ar', group: 'B' },
  { name: 'Saudi Arabia', iso2: 'sa', group: 'B' },
  { name: 'Mexico', iso2: 'mx', group: 'B' },
  { name: 'Poland', iso2: 'pl', group: 'B' },

  // CONFIRMED GROUP C
  { name: 'France', iso2: 'fr', group: 'C' },
  { name: 'Netherlands', iso2: 'nl', group: 'C' },
  { name: 'Senegal', iso2: 'sn', group: 'C' },
  { name: 'Ecuador', iso2: 'ec', group: 'C' },

  // CONFIRMED GROUP D
  { name: 'England', iso2: 'gb-eng', group: 'D' },
  { name: 'Iran', iso2: 'ir', group: 'D' },
  { name: 'USA', iso2: 'us', group: 'D' },
  { name: 'Wales', iso2: 'gb-wls', group: 'D' },

  // CONFIRMED GROUP E
  { name: 'Belgium', iso2: 'be', group: 'E' },
  { name: 'Canada', iso2: 'ca', group: 'E' },
  { name: 'Morocco', iso2: 'ma', group: 'E' },
  { name: 'Croatia', iso2: 'hr', group: 'E' },

  // CONFIRMED GROUP F
  { name: 'Brazil', iso2: 'br', group: 'F' },
  { name: 'Switzerland', iso2: 'ch', group: 'F' },
  { name: 'Cameroon', iso2: 'cm', group: 'F' },
  { name: 'Serbia', iso2: 'rs', group: 'F' },

  // CONFIRMED GROUP G
  { name: 'Portugal', iso2: 'pt', group: 'G' },
  { name: 'South Korea', iso2: 'kr', group: 'G' },
  { name: 'Uruguay', iso2: 'uy', group: 'G' },
  { name: 'Ghana', iso2: 'gh', group: 'G' },

  // CONFIRMED GROUP H
  { name: 'Italy', iso2: 'it', group: 'H' },
  { name: 'Denmark', iso2: 'dk', group: 'H' },
  { name: 'Tunisia', iso2: 'tn', group: 'H' },
  { name: 'Australia', iso2: 'au', group: 'H' },
]

// Map for quick lookup by name
export const teamsByName: Record<string, typeof WC26_TEAMS[0]> = {}
for (const team of WC26_TEAMS) {
  teamsByName[team.name.toLowerCase()] = team
  // Also add common alternate names
  if (team.name === 'USA') {
    teamsByName['united states'] = team
  }
  if (team.name === 'South Korea') {
    teamsByName['korea'] = team
  }
}


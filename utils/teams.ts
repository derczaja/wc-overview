// World Cup 2026 teams - from https://worldcup26.ir/get/teams
// Format: { name, iso2, flagFile, group }
// 48 teams total in 12 groups

export const WC26_TEAMS = [
    // Group A
    {name: 'South Africa', iso2: 'za', flagFile: 'za.svg', group: 'A'},
    {name: 'South Korea', iso2: 'kr', flagFile: 'kr.svg', group: 'A'},
    {name: 'Czech Republic', iso2: 'cz', flagFile: 'cz.svg', group: 'A'},
    {name: 'Mexico', iso2: 'mx', flagFile: 'mx.svg', group: 'A'},

    // Group B
    {name: 'Canada', iso2: 'ca', flagFile: 'ca.svg', group: 'B'},
    {name: 'Bosnia and Herzegovina', iso2: 'ba', flagFile: 'ba.svg', group: 'B'},
    {name: 'Qatar', iso2: 'qa', flagFile: 'qa.svg', group: 'B'},
    {name: 'Switzerland', iso2: 'ch', flagFile: 'ch.svg', group: 'B'},

    // Group C
    {name: 'Brazil', iso2: 'br', flagFile: 'br.svg', group: 'C'},
    {name: 'Scotland', iso2: 'sct', flagFile: 'sct.svg', group: 'C'},
    {name: 'Morocco', iso2: 'ma', flagFile: 'ma.svg', group: 'C'},
    {name: 'Haiti', iso2: 'ht', flagFile: 'ht.svg', group: 'C'},

    // Group D
    {name: 'Turkey', iso2: 'tr', flagFile: 'tr.svg', group: 'D'},
    {name: 'United States', iso2: 'us', flagFile: 'us.svg', group: 'D'},
    {name: 'Australia', iso2: 'au', flagFile: 'au.svg', group: 'D'},
    {name: 'Paraguay', iso2: 'py', flagFile: 'py.svg', group: 'D'},

    // Group E
    {name: 'Germany', iso2: 'de', flagFile: 'de.svg', group: 'E'},
    {name: 'Ivory Coast', iso2: 'ci', flagFile: 'ci.svg', group: 'E'},
    {name: 'Ecuador', iso2: 'ec', flagFile: 'ec.svg', group: 'E'},
    {name: 'Curaçao', iso2: 'cw', flagFile: 'cw.svg', group: 'E'},

    // Group F
    {name: 'Netherlands', iso2: 'nl', flagFile: 'nl.svg', group: 'F'},
    {name: 'Japan', iso2: 'jp', flagFile: 'jp.svg', group: 'F'},
    {name: 'Tunisia', iso2: 'tn', flagFile: 'tn.svg', group: 'F'},
    {name: 'Sweden', iso2: 'se', flagFile: 'se.svg', group: 'F'},

    // Group G
    {name: 'Belgium', iso2: 'be', flagFile: 'be.svg', group: 'G'},
    {name: 'Egypt', iso2: 'eg', flagFile: 'eg.svg', group: 'G'},
    {name: 'New Zealand', iso2: 'nz', flagFile: 'nz.svg', group: 'G'},
    {name: 'Iran', iso2: 'ir', flagFile: 'ir.svg', group: 'G'},

    // Group H
    {name: 'Spain', iso2: 'es', flagFile: 'es.svg', group: 'H'},
    {name: 'Saudi Arabia', iso2: 'sa', flagFile: 'sa.svg', group: 'H'},
    {name: 'Uruguay', iso2: 'uy', flagFile: 'uy.svg', group: 'H'},
    {name: 'Cape Verde', iso2: 'cv', flagFile: 'cv.svg', group: 'H'},

    // Group I
    {name: 'France', iso2: 'fr', flagFile: 'fr.svg', group: 'I'},
    {name: 'Iraq', iso2: 'iq', flagFile: 'iq.svg', group: 'I'},
    {name: 'Norway', iso2: 'no', flagFile: 'no.svg', group: 'I'},
    {name: 'Senegal', iso2: 'sn', flagFile: 'sn.svg', group: 'I'},

    // Group J
    {name: 'Argentina', iso2: 'ar', flagFile: 'ar.svg', group: 'J'},
    {name: 'Austria', iso2: 'at', flagFile: 'at.svg', group: 'J'},
    {name: 'Poland', iso2: 'pl', flagFile: 'pl.svg', group: 'J'},
    {name: 'Algeria', iso2: 'dz', flagFile: 'dz.svg', group: 'J'},
    {name: 'Jordan', iso2: 'jo', flagFile: 'jo.svg', group: 'J'},

    // Group K
    {name: 'Portugal', iso2: 'pt', flagFile: 'pt.svg', group: 'K'},
    {name: 'Uzbekistan', iso2: 'uz', flagFile: 'uz.svg', group: 'K'},
    {name: 'Colombia', iso2: 'co', flagFile: 'co.svg', group: 'K'},
    {name: 'DR Congo', iso2: 'cd', flagFile: 'cd.svg', group: 'K'},

    // Group L
    {name: 'England', iso2: 'eng', flagFile: 'eng.svg', group: 'L'},
    {name: 'Croatia', iso2: 'hr', flagFile: 'hr.svg', group: 'L'},
    {name: 'Ghana', iso2: 'gh', flagFile: 'gh.svg', group: 'L'},
    {name: 'Panama', iso2: 'pa', flagFile: 'pa.svg', group: 'L'},
]

// Map for quick lookup by name
export const teamsByName: Record<string, typeof WC26_TEAMS[0]> = {}
for (const team of WC26_TEAMS) {
  teamsByName[team.name.toLowerCase()] = team
  // Also add common alternate names
    if (team.name === 'United States') {
        teamsByName['usa'] = team
  }
  if (team.name === 'South Korea') {
    teamsByName['korea'] = team
  }
    if (team.iso2 === 'cd') {
        teamsByName['democratic republic of the congo'] = team
    }
}

// German name aliases for OpenLigaDB
const germanAliases: Record<string, string> = {
    'mexiko': 'mexico',
    'südkorea': 'south korea',
    'tschechien': 'czech republic',
    'südafrika': 'south africa',
    'schweiz': 'switzerland',
    'kanada': 'canada',
    'katar': 'qatar',
    'bosnien und herzegowina': 'bosnia and herzegovina',
    'schottland': 'scotland',
    'brasilien': 'brazil',
    'marokko': 'morocco',
    'türkei': 'turkey',
    'australien': 'australia',
    'deutschland': 'germany',
    'elfenbeinküste': 'ivory coast',
    'niederlande': 'netherlands',
    'tunesien': 'tunisia',
    'schweden': 'sweden',
    'belgien': 'belgium',
    'ägypten': 'egypt',
    'neuseeland': 'new zealand',
    'spanien': 'spain',
    'saudi arabien': 'saudi arabia',
    'kap verde': 'cape verde',
    'frankreich': 'france',
    'irak': 'iraq',
    'norwegen': 'norway',
    'argentinien': 'argentina',
    'österreich': 'austria',
    'polen': 'poland',
    'algerien': 'algeria',
    'jordanien': 'jordan',
    'usbekistan': 'uzbekistan',
    'kolumbien': 'colombia',
    'dr kongo': 'dr congo',
    'kroatien': 'croatia',
}
for (const [german, english] of Object.entries(germanAliases)) {
    if (teamsByName[english]) teamsByName[german] = teamsByName[english]
}


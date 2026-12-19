/**
 * Converts a Path of Exile league display ID into the slug format used in `poe.ninja` URLs.
 * @param league - Active league ID (e.g. `'Standard'`, `'Hardcore Settlers'`).
 * @returns Lowercase URL slug (e.g. `'standard'`, `'settlershc'`).
 */
export function leagueIdToNinjaSlug (league: string): string {
  switch (league) {
    case 'Standard': return 'standard'
    case 'Hardcore': return 'hardcore'
    default: {
      let ninjaId = league.replace('Hardcore ', '').toLowerCase()
      if (league.startsWith('Hardcore ')) {
        ninjaId += 'hc'
      }
      return ninjaId
    }
  }
}

import { CLIENT_STRINGS as _$, ITEM_BY_TRANSLATED, STAT_BY_MATCH_STR } from '@/assets/data'
import { ItemCategory } from '../meta'
import { ModifierType } from '../modifiers'
import type { ParsedItem } from '../ParsedItem'
import { parseQualityNested } from './common-props'
import type { IParserState, SectionParseResult } from './types'

export function parseVaalGem (section: string[], item: IParserState): SectionParseResult {
  if (item.category !== ItemCategory.Gem) return 'PARSER_SKIPPED'

  if (section.length === 1) {
    const gemInfo = ITEM_BY_TRANSLATED('GEM', section[0])
    if (gemInfo) {
      item.vaalGem = gemInfo[0]
      return 'SECTION_PARSED'
    }
  }
  return 'SECTION_SKIPPED'
}

export function parseGem (section: string[], item: ParsedItem): SectionParseResult {
  if (item.category !== ItemCategory.Gem) {
    return 'PARSER_SKIPPED'
  }
  if (section[1]?.startsWith(_$.GEM_LEVEL)) {
    // "Level: 20 (Max)"
    item.gemLevel = parseInt(section[1].slice(_$.GEM_LEVEL.length), 10)

    parseQualityNested(section, item)

    return 'SECTION_PARSED'
  }
  return 'SECTION_SKIPPED'
}

export function parseImbuedGem (section: string[], item: ParsedItem): SectionParseResult {
  if (item.category !== ItemCategory.Gem) return 'PARSER_SKIPPED'

  if (section.length === 1) {
    const support = STAT_BY_MATCH_STR(section[0])
    if (!support) return 'SECTION_SKIPPED'

    item.newMods.push({
      info: { tags: [], type: ModifierType.Imbued },
      stats: [{
        stat: support.stat,
        translation: support.matcher
      }]
    })
    item.imbuedGem = true

    return 'SECTION_PARSED'
  }
  return 'SECTION_SKIPPED'
}

export function parseFacetorsLens (section: string[], item: ParsedItem): SectionParseResult {
  if (item.info.refName !== "Facetor's Lens") return 'PARSER_SKIPPED'

  if (section.length === 1) {
    if (section[0].startsWith(_$.STORED_EXPERIENCE)) {
      item.storedExperience = Number(section[0]
        .slice(_$.STORED_EXPERIENCE.length)
        .replaceAll(/\D/g, ''))
      return 'SECTION_PARSED'
    }
  }
  return 'SECTION_SKIPPED'
}

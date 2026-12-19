import { CLIENT_STRINGS as _$, ITEM_BY_TRANSLATED, STAT_BY_MATCH_STR, StatBetter } from '@/assets/data'
import { parseModType, type ParsedModifier } from '../advanced-mod-desc'
import { ItemCategory } from '../meta'
import { ModifierType } from '../modifiers'
import type { ParsedItem } from '../ParsedItem'
import type { IParserState, SectionParseResult } from './types'

export function parseMapTier (item: IParserState): void {
  const targetName = item.baseType || item.name
  const execResult = _$.MAP_TIER.exec(targetName)
  if (!execResult) return

  item.mapTier = Number(execResult[1])

  // In PoE 2, Waystone base types include "(Tier N)" in items.ndjson.
  if (ITEM_BY_TRANSLATED('ITEM', targetName)) return

  if (item.baseType) {
    item.baseType = item.baseType.replace(execResult[0], '')
  } else {
    item.name = item.name.replace(execResult[0], '')
  }
}

export function parseAreaPropNested (line: string, item: ParsedItem): boolean {
  if (line.startsWith(_$.MAP_ITEM_QUANTITY)) {
    item.areaItemQuantity = parseInt(line.slice(_$.MAP_ITEM_QUANTITY.length), 10)
    return true
  } else if (line.startsWith(_$.MAP_ATLAS_DROPS)) {
    item.areaAtlasDrops = parseInt(line.slice(_$.MAP_ATLAS_DROPS.length), 10)
    return true
  } else if (line.startsWith(_$.MAP_ITEM_RARITY)) {
    item.areaItemRarity = parseInt(line.slice(_$.MAP_ITEM_RARITY.length), 10)
    return true
  } else if (line.startsWith(_$.MAP_MONSTER_PACK_SIZE)) {
    item.areaPackSize = parseInt(line.slice(_$.MAP_MONSTER_PACK_SIZE.length), 10)
    return true
  }
  return false
}

export function parseMap (section: string[], item: ParsedItem): SectionParseResult {
  if (item.category !== ItemCategory.Map) return 'PARSER_SKIPPED'

  let isParsed: SectionParseResult = 'SECTION_SKIPPED'

  for (const line of section) {
    if (parseAreaPropNested(line, item)) {
      isParsed = 'SECTION_PARSED'
    } else if (line.startsWith(_$.MAP_MORE_MAPS)) {
      item.mapMoreMaps = parseInt(line.slice(_$.MAP_MORE_MAPS.length), 10)
      isParsed = 'SECTION_PARSED'
    } else if (line.startsWith(_$.MAP_MORE_THREADS)) {
      item.mapMoreThreads = parseInt(line.slice(_$.MAP_MORE_THREADS.length), 10)
      isParsed = 'SECTION_PARSED'
    } else if (line.startsWith(_$.MAP_MORE_CURRENCY)) {
      item.mapMoreCurrency = parseInt(line.slice(_$.MAP_MORE_CURRENCY.length), 10)
      isParsed = 'SECTION_PARSED'
    } else if (line.startsWith(_$.MAP_MORE_DIVINATION_CARDS)) {
      item.mapMoreDivCards = parseInt(line.slice(_$.MAP_MORE_DIVINATION_CARDS.length), 10)
      isParsed = 'SECTION_PARSED'
    } else if (line.startsWith(_$.MAP_AREA)) {
      const areaName = section[0].slice(_$.MAP_AREA.length)
      const areaInfo = ITEM_BY_TRANSLATED('AREA', areaName)
      if (!areaInfo) throw new Error('Unknown Area name.')
      item.mapArea = areaInfo[0]
      isParsed = 'SECTION_PARSED'
    } else if (_$.MAP_COMPLETION_REWARD.test(line)) {
      const rewardName = _$.MAP_COMPLETION_REWARD.exec(line)![1]
      const rewardInfo = ITEM_BY_TRANSLATED('UNIQUE', rewardName)
      if (!rewardInfo) throw new Error('Unknown Unique Item.')
      item.mapCompletionReward = rewardInfo[0]
      isParsed = 'SECTION_PARSED'
    }
  }

  return isParsed
}

export function parseAreaLevelNested (section: string[], item: ParsedItem): boolean {
  for (const line of section) {
    if (line.startsWith(_$.AREA_LEVEL)) {
      item.areaLevel = Number(line.slice(_$.AREA_LEVEL.length))
      return true
    }
  }
  return false
}

export function parseAreaLevel (section: string[], item: ParsedItem): SectionParseResult {
  if (
    item.info.refName !== 'Chronicle of Atzoatl' &&
    item.info.refName !== 'Expedition Logbook' &&
    item.info.refName !== 'Mirrored Tablet' &&
    item.info.refName !== 'Forbidden Tome'
  ) return 'PARSER_SKIPPED'

  if (!parseAreaLevelNested(section, item)) {
    return 'SECTION_SKIPPED'
  }

  return 'SECTION_PARSED'
}

export function parseChart (section: string[], item: ParsedItem): SectionParseResult {
  if (item.category !== ItemCategory.Chart) return 'PARSER_SKIPPED'

  if (!parseAreaLevelNested(section, item)) {
    return 'SECTION_SKIPPED'
  }

  const areaInfo = ITEM_BY_TRANSLATED('AREA', section[0])
  if (!areaInfo) throw new Error('Unknown Area name.')
  item.mapArea = areaInfo[0]

  for (const line of section) {
    if (parseAreaPropNested(line, item)) {
      // line parsed
    } else if (line.startsWith(_$.CHART_SULPHUR)) {
      item.chartSulphur = parseInt(line.slice(_$.CHART_SULPHUR.length), 10)
    }
  }

  return 'SECTION_PARSED'
}

export function parseLogbookArea (section: string[], item: ParsedItem): SectionParseResult {
  if (item.info.refName !== 'Expedition Logbook') return 'PARSER_SKIPPED'
  if (section.length < 3) return 'SECTION_SKIPPED'

  // skip Logbook Area line, parse Faction
  const faction = STAT_BY_MATCH_STR(section[1])
  if (!faction || !faction.stat.ref.startsWith('Has Logbook Faction:')) return 'SECTION_SKIPPED'

  const areaMods: ParsedModifier[] = [{
    info: { tags: [], type: ModifierType.Pseudo },
    stats: [{
      stat: faction.stat,
      translation: faction.matcher
    }]
  }]

  const { modType, lines } = parseModType(section.slice(2))
  for (const line of lines) {
    const found = STAT_BY_MATCH_STR(line)
    // Area contains an Expedition Boss (#)
    if (found && found.stat.better === StatBetter.NotComparable) {
      areaMods.push({
        info: { tags: [], type: modType },
        stats: [{
          stat: found.stat,
          translation: found.matcher
        }]
      })
    }
  }

  if (!item.logbookAreaMods) {
    item.logbookAreaMods = [areaMods]
  } else {
    item.logbookAreaMods.push(areaMods)
  }

  return 'SECTION_PARSED'
}

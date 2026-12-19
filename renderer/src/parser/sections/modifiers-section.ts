import { CLIENT_STRINGS as _$, STAT_BY_MATCH_STR } from '@/assets/data'
import {
  ENCHANT_LINE,
  SCOURGE_LINE,
  groupLinesByMod,
  isModInfoLine,
  parseModInfoLine,
  parseModType,
  type ModifierInfo,
  type ParsedModifier
} from '../advanced-mod-desc'
import { ItemCategory } from '../meta'
import { ModifierMechanic, ModifierType, sumStatsByModType } from '../modifiers'
import { ItemRarity, type ParsedItem } from '../ParsedItem'
import { linesToStatStrings, tryParseTranslation } from '../stat-translations'
import type { IParserState, SectionParseResult } from './types'

export function parseStatsFromMod (lines: string[], item: ParsedItem, modifier: ParsedModifier): void {
  item.newMods.push(modifier)

  if (modifier.info.type === ModifierType.Veiled) {
    const found = STAT_BY_MATCH_STR(modifier.info.name!)
    if (found) {
      modifier.stats.push({
        stat: found.stat,
        translation: found.matcher
      })
    } else {
      item.unknownModifiers.push({
        text: modifier.info.name!,
        type: modifier.info.type
      })
    }
    return
  }

  const statIterator = linesToStatStrings(lines)
  let stat = statIterator.next()
  while (!stat.done) {
    const parsedStat = tryParseTranslation(stat.value, modifier.info.type, item.category)
    if (parsedStat) {
      modifier.stats.push(parsedStat)
      stat = statIterator.next(true)
    } else {
      stat = statIterator.next(false)
    }
  }

  item.unknownModifiers.push(...stat.value.map(line => ({
    text: line,
    type: modifier.info.type
  })))
}

export function parseModifiers (section: string[], item: IParserState): SectionParseResult {
  if (
    item.rarity !== ItemRarity.Normal &&
    item.rarity !== ItemRarity.Magic &&
    item.rarity !== ItemRarity.Rare &&
    item.rarity !== ItemRarity.Unique &&
    item.info.refName !== 'Viscera'
  ) {
    return 'PARSER_SKIPPED'
  }

  const recognizedLine = section.find(line =>
    line.endsWith(ENCHANT_LINE) ||
    line.endsWith(SCOURGE_LINE) ||
    isModInfoLine(line)
  )

  if (!recognizedLine) {
    return 'SECTION_SKIPPED'
  }

  if (isModInfoLine(recognizedLine)) {
    for (const { modLine, statLines } of groupLinesByMod(section)) {
      const modInfo = parseModInfoLine(modLine, item.adapter)
      if (statLines[0] === _$.VEILED_PREFIX || statLines[0] === _$.VEILED_SUFFIX) {
        modInfo.type = ModifierType.Veiled
        item.isVeiled = true
      }
      parseStatsFromMod(statLines, item, { info: modInfo, stats: [] })
    }
  } else {
    const { modType, lines } = parseModType(section)
    const modInfo: ModifierInfo = {
      type: modType,
      tags: []
    }
    parseStatsFromMod(lines, item, { info: modInfo, stats: [] })
  }

  return 'SECTION_PARSED'
}

export function augmentModifiers (item: ParsedItem): void {
  for (const mod of item.newMods) {
    if (item.isSynthesised && mod.info.type === ModifierType.Implicit) {
      mod.info.mechanic ??= ModifierMechanic.Synthesised
    }

    for (const stat of mod.stats) {
      if (stat.roll?.generation !== 'legacy' || stat.roll.unscalable) continue

      if (item.rarity === ItemRarity.Unique && item.isCorrupted) {
        stat.roll.generation = 'volatile'
      } else if (item.rarity === ItemRarity.Rare && item.isMirrored &&
        (item.category === ItemCategory.Ring || item.category === ItemCategory.Amulet)
      ) {
        stat.roll.generation = 'reflecting'
      }
    }
  }
}

/**
 * @deprecated
 */
export function transformToLegacyModifiers (item: ParsedItem): void {
  item.statsByType = sumStatsByModType(item.newMods)
}

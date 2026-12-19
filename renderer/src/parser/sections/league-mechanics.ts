import { CLIENT_STRINGS as _$, ITEM_BY_REF, ITEM_BY_TRANSLATED, STAT_BY_MATCH_STR } from '@/assets/data'
import { IMPLICIT_LINE, parseModType, type ModifierInfo } from '../advanced-mod-desc'
import { ItemCategory } from '../meta'
import { ModifierType } from '../modifiers'
import { IncursionRoom, type ParsedItem } from '../ParsedItem'
import { tryParseTranslation, type ParsedStat } from '../stat-translations'
import { parseAreaLevelNested } from './maps-areas'
import { parseStatsFromMod } from './modifiers-section'
import type { SectionParseResult } from './types'

export function parseViscera (section: string[], item: ParsedItem): SectionParseResult {
  if (item.info.refName !== 'Viscera') return 'PARSER_SKIPPED'
  if (section.length === 1) {
    switch (section[0]) {
      case _$.VISCERA_HEAD:
        item.category = ItemCategory.HeadViscera; break
      case _$.VISCERA_LOWER_LIMB:
        item.category = ItemCategory.LowerLimbViscera; break
      case _$.VISCERA_UPPER_LIMB:
        item.category = ItemCategory.UpperLimbViscera; break
      case _$.VISCERA_TORSO:
        item.category = ItemCategory.TorsoViscera; break
    }
    if (item.category) return 'SECTION_PARSED'
  }
  return 'SECTION_SKIPPED'
}

export function parseMercenary (section: string[], item: ParsedItem): SectionParseResult {
  if (item.info.refName !== 'Mercenary Warrant') return 'PARSER_SKIPPED'

  for (const line of section) {
    if (line.startsWith(_$.MERCENARY_LEVEL)) {
      item.itemLevel = Number(line.slice(_$.MERCENARY_LEVEL.length))
    } else if (line.startsWith(_$.MERCENARY_BUILD)) {
      let buildInfo = ITEM_BY_TRANSLATED('MERCENARY_BUILD', line.slice(_$.MERCENARY_BUILD.length))
      if (!buildInfo) throw new Error('Unknown Mercenary Build.')

      if (typeof buildInfo[0].mercenaryBuild === 'string') {
        buildInfo = ITEM_BY_REF('MERCENARY_BUILD', buildInfo[0].mercenaryBuild)!
      }
      item.mercenaryBuild = buildInfo[0]
    }
  }

  if (item.mercenaryBuild) {
    return 'SECTION_PARSED'
  }
  return 'SECTION_SKIPPED'
}

export function parseMercenaryGems (section: string[], item: ParsedItem): SectionParseResult {
  if (item.info.refName !== 'Mercenary Warrant') return 'PARSER_SKIPPED'

  const skill = tryParseTranslation({ string: section[0], unscalable: true }, ModifierType.Pseudo, ItemCategory.MercenaryWarrant)
  if (!skill) return 'SECTION_SKIPPED'

  const group: ParsedStat[] = [skill]

  for (const line of section.slice(1)) {
    const support = tryParseTranslation({ string: line, unscalable: true }, ModifierType.Pseudo, ItemCategory.MercenaryWarrant)
    if (support) {
      group.push(support)
    }
    if (!support || (support.stat.mercenary!.syntheticFamily && support.stat.mercenary!.tier !== 3)) {
      item.unknownModifiers.push({
        text: `${line} [${section[0]}]`,
        type: ModifierType.Pseudo
      })
    }
  }

  if (!item.mercenarySkills) {
    item.mercenarySkills = []
  }
  item.mercenarySkills.push(group)

  return 'SECTION_PARSED'
}

export function parseSentinelCharge (section: string[], item: ParsedItem): SectionParseResult {
  if (item.category !== ItemCategory.Sentinel) return 'PARSER_SKIPPED'

  if (section.length === 1) {
    if (section[0].startsWith(_$.SENTINEL_CHARGE)) {
      item.sentinelCharge = parseInt(section[0].slice(_$.SENTINEL_CHARGE.length), 10)
      return 'SECTION_PARSED'
    }
  }
  return 'SECTION_SKIPPED'
}

export function parseScryingOrb (section: string[], item: ParsedItem): SectionParseResult {
  if (item.info.refName !== 'Scrying Orb') return 'PARSER_SKIPPED'

  if (section.length === 1) {
    if (section[0].startsWith(_$.MAP_AREA)) {
      const areaName = section[0].slice(_$.MAP_AREA.length)
      const areaInfo = ITEM_BY_TRANSLATED('AREA', areaName)
      if (!areaInfo) throw new Error('Unknown Area name.')
      item.mapArea = areaInfo[0]
      return 'SECTION_PARSED'
    }
  }
  return 'SECTION_SKIPPED'
}

export function parseHeistContract (section: string[], item: ParsedItem): SectionParseResult {
  if (item.category !== ItemCategory.HeistContract) return 'PARSER_SKIPPED'

  if (!parseAreaLevelNested(section, item)) {
    return 'SECTION_SKIPPED'
  }

  item.heistContract = {}

  for (const line of section) {
    const jobMatch = line.match(_$.HEIST_CONTRACT_JOB)
    if (jobMatch) {
      switch (jobMatch.groups!.job) {
        case _$.HEIST_JOB_LOCKPICKING:
          item.heistContract.requiredJob = 'Lockpicking'; break
        case _$.HEIST_JOB_BRUTEFORCE:
          item.heistContract.requiredJob = 'Brute Force'; break
        case _$.HEIST_JOB_PERCEPTION:
          item.heistContract.requiredJob = 'Perception'; break
        case _$.HEIST_JOB_DEMOLITION:
          item.heistContract.requiredJob = 'Demolition'; break
        case _$.HEIST_JOB_COUNTERTHAUMATURGY:
          item.heistContract.requiredJob = 'Counter-Thaumaturgy'; break
        case _$.HEIST_JOB_TRAPDISARMAMENT:
          item.heistContract.requiredJob = 'Trap Disarmament'; break
        case _$.HEIST_JOB_AGILITY:
          item.heistContract.requiredJob = 'Agility'; break
        case _$.HEIST_JOB_DECEPTION:
          item.heistContract.requiredJob = 'Deception'; break
        case _$.HEIST_JOB_ENGINEERING:
          item.heistContract.requiredJob = 'Engineering'; break
      }
      item.heistContract.jobLevel = Number(jobMatch.groups!.level)
      continue
    }

    const targetMatch = line.match(_$.HEIST_CONTRACT_TARGET)
    if (targetMatch) {
      if (targetMatch[1] === _$.HEIST_TARGET_PRICELESS) {
        item.heistContract.targetValue = 'Priceless'
      }
      continue
    }
  }

  return 'SECTION_PARSED'
}

export function parseHeistBlueprint (section: string[], item: ParsedItem): SectionParseResult {
  if (item.category !== ItemCategory.HeistBlueprint) return 'PARSER_SKIPPED'

  if (!parseAreaLevelNested(section, item)) {
    return 'SECTION_SKIPPED'
  }

  item.heistBlueprint = {}

  for (const line of section) {
    if (line.startsWith(_$.HEIST_BLUEPRINT_TARGET)) {
      const targetText = line.slice(_$.HEIST_BLUEPRINT_TARGET.length)
      switch (targetText) {
        case _$.HEIST_BLUEPRINT_ENCHANTS:
          item.heistBlueprint.target = 'Enchants'; break
        case _$.HEIST_BLUEPRINT_GEMS:
          item.heistBlueprint.target = 'Gems'; break
        case _$.HEIST_BLUEPRINT_REPLICAS:
          item.heistBlueprint.target = 'Replicas'; break
        case _$.HEIST_BLUEPRINT_TRINKETS:
          item.heistBlueprint.target = 'Trinkets'; break
      }
    } else if (line.startsWith(_$.HEIST_WINGS_REVEALED)) {
      const [revealed, total] = line.slice(_$.HEIST_WINGS_REVEALED.length).split('/')
      item.heistBlueprint.wingsRevealed = parseInt(revealed, 10)
      item.heistBlueprint.wingsTotal = parseInt(total, 10)
    }
  }

  return 'SECTION_PARSED'
}

export function parseAtzoatlRooms (section: string[], item: ParsedItem): SectionParseResult {
  if (item.info.refName !== 'Chronicle of Atzoatl') return 'PARSER_SKIPPED'
  if (section[0] !== _$.INCURSION_OPEN) return 'SECTION_SKIPPED'

  let state = IncursionRoom.Open
  for (const line of section.slice(1)) {
    if (line === _$.INCURSION_OBSTRUCTED) {
      state = IncursionRoom.Obstructed
      continue
    }

    const found = STAT_BY_MATCH_STR(line)
    if (found) {
      item.newMods.push({
        info: { tags: [], type: ModifierType.Pseudo },
        stats: [{
          stat: found.stat,
          translation: {
            string: (state === IncursionRoom.Open)
              ? found.matcher.string
              : `${_$.INCURSION_OBSTRUCTED} ${found.matcher.string}`
          },
          roll: { value: state, min: state, max: state, dp: false, unscalable: true }
        }]
      })
    } else {
      item.unknownModifiers.push({
        text: line,
        type: ModifierType.Pseudo
      })
    }
  }

  return 'SECTION_PARSED'
}

export function parseMirroredTablet (section: string[], item: ParsedItem): SectionParseResult {
  if (item.info.refName !== 'Mirrored Tablet') return 'PARSER_SKIPPED'
  if (section.length < 8) return 'SECTION_SKIPPED'

  for (const line of section) {
    const found = tryParseTranslation({ string: line, unscalable: true }, ModifierType.Pseudo, undefined)
    if (found) {
      item.newMods.push({
        info: { tags: [], type: ModifierType.Pseudo },
        stats: [found]
      })
    } else {
      item.unknownModifiers.push({
        text: line,
        type: ModifierType.Pseudo
      })
    }
  }

  return 'SECTION_PARSED'
}

export function parseFilledCoffin (section: string[], item: ParsedItem): SectionParseResult {
  if (item.info.refName !== 'Filled Coffin') return 'PARSER_SKIPPED'
  if (!section.some(line => line.endsWith(IMPLICIT_LINE))) return 'SECTION_SKIPPED'

  const { lines } = parseModType(section)
  const modInfo: ModifierInfo = {
    type: ModifierType.Necropolis,
    tags: []
  }
  parseStatsFromMod(lines, item, { info: modInfo, stats: [] })

  return 'SECTION_PARSED'
}

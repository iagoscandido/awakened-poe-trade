import { ModifierType } from '@/parser/modifiers'
import { getRollOrMinmaxAvg } from '@/parser/stat-translations'
import type { ParsedItem } from '@/parser/ParsedItem'

const VALUE_AUGMENTED = ' (augmented)'
const POE2_ELEMENTAL_PREFIXES = ['Fire Damage: ', 'Cold Damage: ', 'Lightning Damage: '] as const

/**
 * Parses Path of Exile 2 specific property lines (`Waystone Tier:` and `Spirit:`)
 * into the mutable `ParsedItem` without consuming the section for other parsers.
 * @param section - Lines of the current tooltip section.
 * @param item - Mutable parsed item target.
 */
export function parsePoe2SectionProps (section: string[], item: ParsedItem): void {
  for (const line of section) {
    if (line.startsWith('Waystone Tier: ')) {
      const tier = Number(line.slice('Waystone Tier: '.length).replace(VALUE_AUGMENTED, ''))
      if (!Number.isNaN(tier)) {
        item.waystoneTier = tier
        item.mapTier = tier
      }
    } else if (line.startsWith('Spirit: ')) {
      const spirit = Number(line.slice('Spirit: '.length).replace(VALUE_AUGMENTED, ''))
      if (!Number.isNaN(spirit)) {
        item.spirit = spirit
      }
    }
  }
}

/**
 * Parses a PoE 2 separate elemental weapon damage line (`Fire/Cold/Lightning Damage: A-B`).
 * @param line - Single tooltip line from the weapon property section.
 * @returns Average elemental damage if matched, otherwise `undefined`.
 */
export function parsePoe2ElementalDamageLine (line: string): number | undefined {
  for (const prefix of POE2_ELEMENTAL_PREFIXES) {
    if (line.startsWith(prefix)) {
      return getRollOrMinmaxAvg(
        line.slice(prefix.length).split('-').map(str => parseInt(str, 10))
      )
    }
  }
  return undefined
}

/**
 * Maps Path of Exile 2 advanced modifier header types (`{ Rune Modifier }`,
 * `{ Enchant Modifier }`, `{ Fractured Modifier }`, `{ Crafted Modifier }`)
 * to their corresponding `ModifierType`.
 * @param headerType - Captured `type` group from `MODIFIER_LINE`.
 * @returns Matching `ModifierType`, or `undefined` if not a PoE 2 header type.
 */
export function resolvePoe2ModHeaderType (headerType: string): ModifierType | undefined {
  switch (headerType) {
    case 'Enhancement':
    case 'Enchant Modifier':
      return ModifierType.Enchant
    case 'Corruption Enhancement':
      return ModifierType.Implicit
    case 'Rune Modifier':
      return ModifierType.Rune
    case 'Fractured':
    case 'Fractured Modifier':
      return ModifierType.Fractured
    case 'Crafted':
    case 'Crafted Modifier':
      return ModifierType.Crafted
    case 'Desecrated':
    case 'Desecrated Prefix':
    case 'Desecrated Suffix':
    case 'Desecrated Modifier':
      return ModifierType.Desecrated
    case 'Unique Modifier':
    case 'Vaal Unique Modifier':
      return ModifierType.Explicit
    default:
      return undefined
  }
}

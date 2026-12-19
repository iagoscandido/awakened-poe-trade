import { ItemRarity, type ParsedItem } from '@/parser'
import { ModifierType } from '@/parser/modifiers'
import { FilterTag, ItemHasEmptyModifier, type StatFilter } from '../interfaces'
import type { FiltersCreationContext } from '../create-stat-filters'

/**
 * Applies Cluster Jewel passive-count bracket rules and hides the constant jewel-socket stat.
 * @param filters - Mutable stat filter list.
 * @param exact - Whether filters are being built in exact/base-item mode.
 */
export function applyClusterJewelRules (filters: StatFilter[], exact: boolean): void {
  for (const filter of filters) {
    if (filter.statRef === '# Added Passive Skills are Jewel Sockets') {
      filter.hidden = 'filters.hide_const_roll'
      filter.disabled = true
    }

    // https://www.poewiki.net/wiki/Cluster_Jewel#Optimal_passive_skill_amounts
    if (filter.statRef === 'Adds # Passive Skills') {
      filter.disabled = false

      // 4 is [_, 5]
      if (filter.roll!.value === 4) {
        filter.roll!.max = 5
      // 5 is [5, 5] (and [_, 5] for Rare jewel)
      } else if (filter.roll!.value === 5 && exact) {
        filter.roll!.min = filter.roll!.default.min
      // 3, 6, 10, 11, 12 are [n, _]
      } else if (
        filter.roll!.value === 3 ||
        filter.roll!.value === 6 ||
        filter.roll!.value === 10 ||
        filter.roll!.value === 11 ||
        filter.roll!.value === 12
      ) {
        filter.roll!.min = filter.roll!.default.min
        filter.roll!.max = undefined
      }
      // else 2, 5(Rare), 8, 9 are [_ , n]
    }
  }
}

/**
 * Hides Harvest/Instilling flask enchants unless an Enkindling Orb mod is present.
 * @param filters - Mutable stat filter list.
 */
export function applyFlaskRules (filters: StatFilter[]): void {
  const usedEnkindling = filters.find(filter => filter.statRef === 'Gains no Charges during Flask Effect')
  for (const filter of filters) {
    if (filter.tag === FilterTag.Enchant && !usedEnkindling) {
      filter.hidden = 'hide_harvest_and_instilling'
      filter.disabled = true
    }
  }
}

/**
 * Determines whether a Rare uncorrupted, non-mirrored item has an open prefix or suffix slot
 * eligible for the `1 Empty or Crafted Modifier` pseudo filter.
 * @param ctx - Filter creation context.
 * @returns Missing slot type (`Prefix` or `Suffix`), or `false` if not applicable.
 */
export function showHasEmptyModifier (ctx: FiltersCreationContext): ItemHasEmptyModifier | false {
  const { item }: { item: ParsedItem } = ctx

  if (
    item.rarity !== ItemRarity.Rare ||
    item.isCorrupted ||
    item.isMirrored
  ) return false

  const randomMods = item.newMods.filter(mod =>
    mod.info.type === ModifierType.Explicit ||
    mod.info.type === ModifierType.Fractured ||
    mod.info.type === ModifierType.Veiled ||
    mod.info.type === ModifierType.Crafted)

  const craftedMod = randomMods.find(mod => mod.info.type === ModifierType.Crafted)

  if (
    (randomMods.length === 5 && !craftedMod) ||
    (randomMods.length === 6 && craftedMod)
  ) {
    let prefixes = randomMods.filter(mod => mod.info.generation === 'prefix').length
    let suffixes = randomMods.filter(mod => mod.info.generation === 'suffix').length

    if (craftedMod) {
      if (craftedMod.info.generation === 'prefix') {
        prefixes -= 1
      } else {
        suffixes -= 1
      }
    }

    if (prefixes === 2) return ItemHasEmptyModifier.Prefix
    if (suffixes === 2) return ItemHasEmptyModifier.Suffix
  }

  return false
}

import type { ParsedItem } from '@/parser'
import { ITEM_BY_REF, type BaseType } from '@/assets/data'
import type { ItemFilters } from '../interfaces'

export const SPECIAL_SUPPORT_GEM = ['Empower Support', 'Enlighten Support', 'Enhance Support']

/**
 * Options required to translate item names when constructing `ItemFilters`.
 */
export interface ICreateItemFilterOptions {
  league: string
  merchantOnly: boolean
  currency: string | null
  collapseListings: 'app' | 'api'
  activateStockFilter: boolean
  exact: boolean
  useEn: boolean
}

/**
 * Returns the English reference name when `useEn` is active, otherwise the localized name.
 * @param opts - Item filter creation options.
 * @param info - Base item metadata entry.
 * @returns Trade query display name.
 */
export function tradeName (opts: ICreateItemFilterOptions, info: BaseType): string {
  return opts.useEn ? info.refName : info.name
}

/**
 * Populates gem-specific trade search filters (transfigured discriminator, Vaal sub-query,
 * corruption, imbued state, level, and quality).
 * @param item - Parsed gem item.
 * @param filters - Mutable base `ItemFilters` structure.
 * @param opts - Creation options.
 * @returns Completed `ItemFilters` for the gem.
 */
export function createGemFilters (
  item: ParsedItem,
  filters: ItemFilters,
  opts: ICreateItemFilterOptions
): ItemFilters {
  if (!item.info.gem!.transfigured) {
    filters.searchExact = {
      baseType: item.info.name,
      baseTypeTrade: tradeName(opts, item.info)
    }
  } else {
    const normalGem = ITEM_BY_REF('GEM', item.info.gem!.normalVariant!)![0]
    filters.searchExact = {
      baseType: item.info.name,
      baseTypeTrade: tradeName(opts, normalGem),
      discriminatorTrade: item.info.tradeDisc!
    }
  }

  if (item.vaalGem) {
    filters.searchExact.sub = {
      baseType: item.vaalGem.name,
      baseTypeTrade: tradeName(opts, item.vaalGem),
      discriminatorTrade: item.info.tradeDisc,
      disabled: false
    }
  }

  filters.corrupted = {
    value: Boolean(item.isCorrupted),
    twice: Boolean(item.isCorrupted?.twice)
  }

  if (!item.imbuedGem && item.isCorrupted && item.gemLevel! >= 20) {
    filters.imbuedGem = {
      disabled: true
    }
  }

  filters.gemLevel = {
    value: item.gemLevel!,
    disabled: (item.gemLevel! < item.info.gem!.maxLevel)
  }

  if (item.quality) {
    filters.quality = {
      value: item.quality,
      disabled: (item.info.gem!.maxLevel === 1) ? false
        : (item.info.gem!.maxLevel === 20 && !item.info.gem!.transfigured)
            ? (item.quality < 16)
            : (item.quality < 20)
    }
  }

  return filters
}

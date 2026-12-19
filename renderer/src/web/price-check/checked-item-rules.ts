import { ItemCategory, ItemRarity, type ParsedItem } from '@/parser'
import { CATEGORY_TO_TRADE_ID } from './trade/pathofexile-trade'

/**
 * Subset of price-check widget options controlling automatic search behavior.
 */
export interface IAutoSearchSettings {
  smartInitialSearch: boolean
  lockedInitialSearch: boolean
}

/**
 * Determines whether opening price-check for `item` should immediately trigger a search query.
 * @param item - Parsed item under inspection.
 * @param activePresetId - Active filter preset identifier.
 * @param advancedCheck - Whether the item was opened in locked/advanced overlay mode.
 * @param settings - Widget auto-search preferences.
 * @returns `true` if the trade search should execute immediately.
 */
export function shouldAutoSearch (
  item: ParsedItem,
  activePresetId: string,
  advancedCheck: boolean,
  settings: IAutoSearchSettings
): boolean {
  if ((!advancedCheck && !settings.smartInitialSearch) ||
      (advancedCheck && !settings.lockedInitialSearch)) {
    return false
  }

  return Boolean(
    (item.rarity === ItemRarity.Unique) ||
    (activePresetId === 'filters.preset_bulk') ||
    (item.mapCompletionReward) ||
    (item.category === ItemCategory.HeistContract) ||
    (item.category === ItemCategory.HeistBlueprint) ||
    (item.category === ItemCategory.SanctumRelic) ||
    (item.category === ItemCategory.Charm) ||
    (item.category === ItemCategory.Idol) ||
    (item.info.refName === 'Viscera') ||
    (!CATEGORY_TO_TRADE_ID.has(item.category!) &&
      item.info.refName !== 'Mercenary Warrant') ||
    (item.isUnidentified) ||
    (item.isVeiled)
  )
}

/**
 * Options controlling whether `poeprices.info` rare item price prediction is eligible.
 */
export interface IPredictionEligibilityOptions {
  enabled: boolean
  language: string
  leagueIsPopular: boolean
}

/**
 * Determines whether `PricePrediction.vue` should be displayed for the active item/preset.
 * @param item - Parsed item under inspection.
 * @param activePresetId - Active filter preset identifier.
 * @param opts - Widget and locale eligibility options.
 * @returns `true` if price prediction should be requested and rendered.
 */
export function shouldShowPredictedPrice (
  item: ParsedItem,
  activePresetId: string,
  opts: IPredictionEligibilityOptions
): boolean {
  if (!opts.enabled ||
      opts.language !== 'en' ||
      !opts.leagueIsPopular) return false

  if (activePresetId === 'filters.preset_base_item') return false

  return item.rarity === ItemRarity.Rare &&
    item.category !== ItemCategory.Map &&
    item.category !== ItemCategory.CapturedBeast &&
    item.category !== ItemCategory.HeistContract &&
    item.category !== ItemCategory.HeistBlueprint &&
    item.category !== ItemCategory.Chart &&
    item.category !== ItemCategory.Invitation &&
    item.info.refName !== 'Expedition Logbook' &&
    !item.isUnidentified
}

import { ModifierType } from '@/parser/modifiers'
import { FilterTag, INTERNAL_TRADE_IDS, type FilterGroup } from '../filters/interfaces'
import { decodeFamilyFromSource as decodeMercenarySupports, SearchMode as MercSearchMode } from '../filters/pseudo/mercenary'
import { appendAndFilter, everyTradeIdToQuery, weightedGroupToQuery } from './query-helpers'
import type { TradeStatGroup } from './types'

/**
 * Appends trade query stat groups for a mercenary skill group, handling primary skills,
 * 6-link/tier-3 constraints, `not` exclusions, and optional/required support gems.
 * @param group - Mercenary filter group from the UI state.
 * @param qAnd - Default `and` stat group.
 * @param qNot - Shared `not` stat group.
 * @param allGroups - Full `query.stats` array on the trade request.
 */
export function appendMercenaryStatGroup (
  group: FilterGroup,
  qAnd: TradeStatGroup,
  qNot: TradeStatGroup,
  allGroups: TradeStatGroup[]
): void {
  const { meta: skill, stats } = group

  if (skill.tag === FilterTag.MercenaryPrimary) {
    appendAndFilter({ ...skill, disabled: false }, qAnd, allGroups)
  } else if (!skill.disabled) {
    appendAndFilter(skill, qAnd, allGroups)
  }

  const socketedSupports = stats.filter(stat => !stat.not && !INTERNAL_TRADE_IDS.includes(stat.tradeId[0]))
  const enabledOptionalGems = socketedSupports.filter(stat => !stat.disabled && stat.option!.value === MercSearchMode.Optional)
  const enabledRequiredGems = socketedSupports.filter(stat => !stat.disabled && stat.option!.value === MercSearchMode.Required)

  const localNotMode = stats.some(stat => stat.tradeId[0] === 'item.mercenary_6link')
  const localNotStats = (localNotMode) ? stats.filter(stat => stat.not && !stat.disabled) : []

  for (const stat of stats) {
    if (skill.disabled || enabledRequiredGems.length === 5) break

    if (stat.not) {
      if (localNotMode) continue

      // add only when enabled, so we don't clutter web UI when players
      // want to open in a browser and check the filters applied
      if (!stat.disabled) {
        qNot.filters.push(...everyTradeIdToQuery(stat))
      }
    } else if (stat.tradeId[0] === 'item.mercenary_6link') {
      const forceEnabled = (stat.disabled && localNotStats.length > 0)
      if (stat.disabled && !forceEnabled) continue

      const possibleSupports = stat.sources
        .map(source => decodeMercenarySupports(source))
        .filter(family => !localNotStats.some(notStat =>
          notStat.statRef === family[0].mercenary!.canonical ||
          notStat.statRef === family[0].ref
        ))
      let tier3Count = (typeof stat.roll?.min === 'number') ? Math.min(Math.max(stat.roll.min, 0), 5) : 0

      const maxTierEnabledCount =
        enabledRequiredGems.filter(stat => stat.mercenary!.maxTier).length +
        ((enabledOptionalGems.length >= 2)
          ? enabledOptionalGems.filter(stat => stat.mercenary!.maxTier).length - 1 : 0)
      if (forceEnabled || maxTierEnabledCount >= tier3Count) {
        tier3Count = 0
      }

      if (tier3Count < 5) {
        // 6-Link group
        allGroups.push({
          type: 'mercenary',
          disabled: false,
          ...weightedGroupToQuery({
            allOf: [skill.tradeId],
            someOf: {
              min: 5,
              ids: possibleSupports.map(family => {
                if (family.length >= 3) {
                  const minTier = (family[0].mercenary!.syntheticFamily) ? 3 : 2
                  family = family.filter(stat => stat.mercenary!.tier! >= minTier)
                }
                return family.flatMap(stat => stat.trade.ids[ModifierType.Pseudo])
              })
            }
          })
        })
      }

      if (tier3Count > 0) {
        // Tier-3 Gems group
        allGroups.push({
          type: 'mercenary',
          disabled: false,
          ...weightedGroupToQuery({
            allOf: [skill.tradeId],
            someOf: {
              min: tier3Count,
              ids: possibleSupports.map(family => {
                // we simply count any last gem in the family as Tier 3,
                // users can override this with "Not" filter, e.g. to remove "Knockback (Tier: 1)"
                return family[family.length - 1].trade.ids[ModifierType.Pseudo]
              })
            }
          })
        })
      }
    }
  }

  if (enabledOptionalGems.length >= 2) {
    // Mixed N-1 & AND group
    allGroups.push({
      type: 'mercenary',
      disabled: false,
      ...weightedGroupToQuery({
        allOf: [
          skill.tradeId,
          ...enabledRequiredGems.map(stat => stat.tradeId)
        ],
        someOf: {
          min: enabledOptionalGems.length - 1,
          ids: enabledOptionalGems.map(stat => stat.tradeId)
        }
      })
    })
  } else {
    // AND group. Not using `weightedGroupToQuery` for better trade site experience
    allGroups.push({
      type: 'mercenary',
      value: (!skill.disabled && enabledRequiredGems.length)
        ? { min: 1 + enabledRequiredGems.length }
        : undefined,
      // for a Skill without any checked Support Gems we use a simple AND filter
      disabled: skill.disabled || !enabledRequiredGems.length,
      filters: [
        ...everyTradeIdToQuery(skill),
        ...socketedSupports.flatMap(stat => everyTradeIdToQuery({
          ...stat,
          option: undefined,
          disabled: (stat.option!.value === MercSearchMode.Optional) ? true : stat.disabled
        }))
      ]
    })
  }
}

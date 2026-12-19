import { ref } from 'vue'
import { distance } from 'fastest-levenshtein'
import { ALTQ_GEM_NAMES, CLIENT_STRINGS as _$, ITEM_BY_TRANSLATED, type BaseType } from '@/assets/data'
import { AppConfig } from '@/web/Config'
import type { CurrencyValue } from '@/web/background/Prices'

/**
 * Item entry pinned inside the `item-search` widget results list.
 */
export interface ISelectedItem {
  info: BaseType
  discr?: string
  chaos?: number
  price?: CurrencyValue
}

/**
 * Manages up to 5 pinned items sorted descending by chaos value for `WidgetItemSearch.vue`.
 * @returns Reactive item list and add/clear helpers.
 */
export function useSelectedItems () {
  const items = ref<ISelectedItem[]>([])

  function addItem (newItem: ISelectedItem): boolean {
    if (items.value.some(item =>
      item.info.name === newItem.info.name &&
      item.discr === newItem.discr
    )) return false

    if (items.value.length < 5) {
      items.value.push(newItem)
      items.value.sort((a, b) => {
        return (b.chaos ?? 0) - (a.chaos ?? 0)
      })
    } else {
      items.value = [newItem]
    }
    return true
  }

  function clearItems (): void {
    items.value = []
  }

  return { items, addItem, clearItems }
}

/**
 * Searches translated item names by multi-term prefix/substring matching, capped at 5 results.
 * @param opts - Query string, target namespace, and name iterator.
 * @returns Matching `BaseType` entries, or `false` when query is too short or exceeds the cap.
 */
export function findItems (opts: {
  search: string
  namespace: 'GEM' | 'UNIQUE'
  itemNames: () => Generator<string>
}): BaseType[] | false {
  const search = opts.search.trim()
  const lcSearch = search.toLowerCase().split(/\s+/).sort((a, b) => b.length - a.length)
  const lcLongestWord = lcSearch[0]
  if (search.length < 3) return false

  const MAX_RESULTS = 5 // NOTE: don't want to pick from too many results
  const out = []
  for (const itemName of opts.itemNames()) {
    const lcName = itemName.toLowerCase()
    if (
      lcSearch.every(part => lcName.includes(part)) &&
      ((AppConfig().language === 'cmn-Hant') || lcName.split(/\s+/).some(part => part.startsWith(lcLongestWord)))
    ) {
      const match = ITEM_BY_TRANSLATED(opts.namespace, itemName)
      out.push(...match ?? [])
      if (out.length > MAX_RESULTS) return false
    }
  }
  return out
}

/**
 * Matches a noisy OCR paragraph against alternate-quality Heist gem names using Levenshtein distance.
 * @param badStr - Raw OCR text line.
 * @returns Closest gem name and alternate quality classification.
 */
export function fuzzyFindHeistGem (badStr: string) {
  badStr = badStr.toLowerCase()

  const qualities = [
    ['Anomalous', _$.QUALITY_ANOMALOUS.toString().slice(2, -2)],
    ['Divergent', _$.QUALITY_DIVERGENT.toString().slice(2, -2)],
    ['Phantasmal', _$.QUALITY_PHANTASMAL.toString().slice(2, -2)]
  ]

  let bestMatch: { name: string, altQuality: string }
  let minDist = Infinity
  for (const name of ALTQ_GEM_NAMES()) {
    for (const [altQuality, reStr] of qualities) {
      const exactStr = reStr.replace('(.*)', name).toLowerCase()
      if (Math.abs(exactStr.length - badStr.length) > 5) {
        continue
      }

      const dist = distance(badStr, exactStr)
      if (dist < minDist) {
        bestMatch = { name, altQuality }
        if (dist === 0) return bestMatch
        minDist = dist
      }
    }
  }
  return bestMatch!
}

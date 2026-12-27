import type { BaseType } from '@/assets/data'
import type { GameCode } from '@/web/currency-assets'

export type PoeNinjaExchangeType =
  | 'Currency'
  | 'Fragment'
  | 'Runegraft'
  | 'AllflameEmber'
  | 'Tattoo'
  | 'Omen'
  | 'DjinnCoin'
  | 'Ducat'
  | 'EnshroudingCrystal'
  | 'DivinationCard'
  | 'Artifact'
  | 'Oil'
  | 'DeliriumOrb'
  | 'Scarab'
  | 'Astrolabe'
  | 'Thread'
  | 'Fossil'
  | 'Resonator'
  | 'Essence'
  | 'Fragments'
  | 'Abyss'
  | 'UncutGems'
  | 'LineageSupportGems'
  | 'Essences'
  | 'SoulCores'
  | 'Idols'
  | 'Runes'
  | 'Ritual'
  | 'Expedition'
  | 'Delirium'
  | 'Breach'
  | 'Verisium'
  | 'Forgemarks'

export type MarketCurrency = 'exalted' | 'chaos' | 'divine'

export interface PoeNinjaExchangeOverview {
  core: {
    primary: string
    secondary: string
    rates: Record<string, number>
  }
  lines: Array<{
    id: string
    primaryValue: number
    maxVolumeCurrency?: string
    maxVolumeRate?: number
    volumePrimaryValue?: number
    sparkline?: {
      data?: Array<number | null>
      totalChange?: number
    }
  }>
  items: Array<{
    id: string
    name: string
    detailsId?: string
  }>
}

export interface PoeNinjaMarketSummary {
  mainCurrency: MarketCurrency
  mainValue: number
  highestVolumeCurrency?: MarketCurrency
  values: Array<{ currency: MarketCurrency, value: number }>
  stackValues?: Array<{ currency: MarketCurrency, value: number }>
  sparkline: number[]
}

const poe1ExchangeTypes: Array<{ match: RegExp, type: PoeNinjaExchangeType }> = [
  { match: /allflame-ember/, type: 'AllflameEmber' },
  { match: /runegraft/, type: 'Runegraft' },
  { match: /tattoo/, type: 'Tattoo' },
  { match: /omen/, type: 'Omen' },
  { match: /djinn-coin/, type: 'DjinnCoin' },
  { match: /ducat/, type: 'Ducat' },
  { match: /enshrouding-crystal/, type: 'EnshroudingCrystal' },
  { match: /artifact/, type: 'Artifact' },
  { match: /-oil$/, type: 'Oil' },
  { match: /delirium-orb/, type: 'DeliriumOrb' },
  { match: /scarab/, type: 'Scarab' },
  { match: /astrolabe/, type: 'Astrolabe' },
  { match: /thread/, type: 'Thread' },
  { match: /fossil/, type: 'Fossil' },
  { match: /resonator/, type: 'Resonator' },
  { match: /essence/, type: 'Essence' },
  { match: /fragment|splinter|shard/, type: 'Fragment' }
]

export function getPoeNinjaExchangeType (
  game: GameCode,
  info: BaseType,
  itemCategory?: string
): PoeNinjaExchangeType | undefined {
  const tradeTag = info.tradeTag?.toLowerCase() ?? ''
  const name = info.refName.toLowerCase()
  const searchable = `${tradeTag} ${name} ${info.icon.toLowerCase()}`.trim()

  if (game === 'poe1') {
    if (info.namespace === 'DIVINATION_CARD') return 'DivinationCard'
    if (info.namespace !== 'ITEM' || !tradeTag || /incubator/.test(searchable)) return undefined

    return poe1ExchangeTypes.find(entry => entry.match.test(searchable))?.type ?? 'Currency'
  }

  const craftableCategory: string = info.craftable?.category ?? ''
  if (craftableCategory === 'Omen' || /omen|saga/.test(searchable)) return 'Ritual'

  if (
    itemCategory?.includes('Viscera') ||
    itemCategory === 'Graft' ||
    /gaze|jawbone|rib|collarbone|cranium/.test(searchable) ||
    /graft|viscera/.test(searchable) ||
    /\/currency\/abyss\//i.test(info.icon)
  ) return 'Abyss'

  if (/simulacrum|delirium|distilled|liquid/.test(searchable)) return 'Delirium'

  if (
    craftableCategory === 'Breachstone' ||
    craftableCategory === 'MapFragment' ||
    craftableCategory === 'PinnacleKey' ||
    craftableCategory === 'VaultKey' ||
    /fragment|splinter|pinnacle-key|vault-key|breachstone/.test(searchable)
  ) return 'Fragments'

  if (
    craftableCategory === 'ExpeditionLogbook' ||
    /expedition|astragali|exotic-coinage|carved /.test(searchable)
  ) return 'Expedition'
  if (craftableCategory === 'UncutSkillGem' || /uncut-/.test(searchable)) {
    return /lineage/.test(searchable) ? 'LineageSupportGems' : 'UncutGems'
  }
  if (/lineage/.test(searchable)) return 'LineageSupportGems'
  if (/essence/.test(searchable)) return 'Essences'
  if (/rune/.test(searchable)) return 'Runes'
  if (/idol/.test(searchable) || itemCategory === 'Idol') return 'Idols'
  if (craftableCategory === 'SoulCore' || /soul-core/.test(searchable)) return 'SoulCores'
  if (/catalyst/.test(searchable)) return 'Breach'
  if (/verisium|alloy/.test(searchable)) return 'Verisium'
  if (/forgemark|bloodmark/.test(searchable)) return 'Forgemarks'
  if (craftableCategory === 'Currency' && info.namespace === 'ITEM' && tradeTag) return 'Currency'

  return undefined
}

export function createPoeNinjaMarketSummary (
  overview: PoeNinjaExchangeOverview,
  game: GameCode,
  info: BaseType,
  itemCategory: string | undefined,
  stackSize?: number
): PoeNinjaMarketSummary | undefined {
  if (!Number.isFinite(overview.core.rates[overview.core.primary] ?? 1)) return undefined

  const itemName = normalizeName(info.refName)
  const tradeTag = normalizeName(info.tradeTag ?? '')
  const item = overview.items.find(entry =>
    (tradeTag.length > 0 && (
      normalizeName(entry.id) === tradeTag ||
      normalizeName(entry.detailsId ?? '') === tradeTag
    )) ||
    normalizeName(entry.name) === itemName
  )
  const line = item && overview.lines.find(entry => entry.id === item.id)
  if (!line || !Number.isFinite(line.primaryValue) || line.primaryValue <= 0) return undefined

  const currencyOrder: MarketCurrency[] = (game === 'poe2')
    ? ['exalted', 'chaos', 'divine']
    : ['chaos', 'divine']
  const values = currencyOrder.flatMap(currency => {
    const rate = (currency === overview.core.primary)
      ? 1
      : overview.core.rates[currency]
    return (Number.isFinite(rate) && rate > 0)
      ? [{ currency, value: line.primaryValue * rate }]
      : []
  })

  if (!values.length) return undefined

  const highestVolumeCurrency = currencyOrder.find(currency =>
    currency === line.maxVolumeCurrency &&
    values.some(value => value.currency === currency))
  const mainCurrency = highestVolumeCurrency ?? values.find(value =>
    value.currency === currencyOrder[0])?.currency ?? values[0].currency
  const mainValue = values.find(value => value.currency === mainCurrency)!.value
  const stackValues = (stackSize != null && stackSize > 1)
    ? values.map(value => ({ currency: value.currency, value: value.value * stackSize }))
    : undefined

  return {
    mainCurrency,
    mainValue,
    highestVolumeCurrency,
    values,
    stackValues,
    sparkline: (line.sparkline?.data ?? []).filter((point): point is number =>
      point != null && Number.isFinite(point))
  }
}

export function sparklinePolyline (values: readonly number[]): string {
  if (values.length < 2) return ''

  const min = Math.min(...values)
  const range = Math.max(...values) - min || 1
  const width = 60
  const height = 12

  return values.map((value, index) => {
    const x = 2 + (index / (values.length - 1)) * width
    const y = 2 + height - ((value - min) / range) * height
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')
}

function normalizeName (name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '')
}

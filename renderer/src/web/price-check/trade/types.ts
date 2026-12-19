import type { StatFilter } from '../filters/interfaces'
import type { Account } from './common'

export interface FilterBoolean { option?: 'true' | 'false' }
export interface FilterRange { min?: number, max?: number }

export interface TradeRequest {
  query: {
    status: { option: 'online' | 'securable' | 'available' | 'any' }
    name?: string | { discriminator: string, option: string }
    type?: string | { discriminator: string, option: string }
    stats: Array<{
      type: 'and' | 'if' | 'count' | 'not' | 'mercenary'
      value?: FilterRange
      filters: Array<{
        id: string
        value?: {
          min?: number
          max?: number
          option?: number | string
        }
        disabled?: boolean
      }>
      disabled?: boolean
    }>
    filters: {
      type_filters?: {
        filters: {
          rarity?: {
            option?: 'nonunique' | 'uniquefoil'
          }
          category?: {
            option?: string
          }
        }
      }
      socket_filters?: {
        filters: {
          links?: FilterRange
          sockets?: {
            w?: number
          }
        }
      }
      misc_filters?: {
        filters: {
          ilvl?: FilterRange
          quality?: FilterRange
          gem_level?: FilterRange
          corrupted?: FilterBoolean
          twice_corrupted?: FilterBoolean
          fractured_item?: FilterBoolean
          gem_imbued?: FilterBoolean
          mirrored?: FilterBoolean
          split?: FilterBoolean
          identified?: FilterBoolean
          stack_size?: FilterRange
          memory_level?: FilterRange
          foulborn_item?: FilterBoolean
          vestigial?: FilterBoolean
          stored_experience?: FilterRange
        }
      }
      armour_filters?: {
        filters: {
          ar?: FilterRange
          es?: FilterRange
          ev?: FilterRange
          ward?: FilterRange
          block?: FilterRange
          base_defence_percentile?: FilterRange
        }
      }
      weapon_filters?: {
        filters: {
          dps?: FilterRange
          pdps?: FilterRange
          edps?: FilterRange
          crit?: FilterRange
          aps?: FilterRange
        }
      }
      map_filters?: {
        filters: {
          map_tier?: FilterRange
          map_iiq?: FilterRange
          map_bonus?: FilterRange
          map_iir?: FilterRange
          map_packsize?: FilterRange
          map_blighted?: FilterBoolean
          map_uberblighted?: FilterBoolean
          area_level?: FilterRange
          map_completion_reward?: { option?: 'any' | string }
          chart_sulphur?: FilterRange
        }
      }
      heist_filters?: {
        filters: {
          heist_wings?: FilterRange
          heist_objective_value?: { option?: 'priceless' }
          heist_agility?: FilterRange
          heist_brute_force?: FilterRange
          heist_counter_thaumaturgy?: FilterRange
          heist_deception?: FilterRange
          heist_demolition?: FilterRange
          heist_engineering?: FilterRange
          heist_lockpicking?: FilterRange
          heist_perception?: FilterRange
          heist_trap_disarmament?: FilterRange
        }
      }
      sentinel_filters?: {
        filters: {
          sentinel_durability?: FilterRange
        }
      }
      trade_filters?: {
        filters: {
          collapse?: FilterBoolean
          indexed?: { option?: string }
          price?: FilterRange | { option?: string }
        }
      }
    }
  }
  sort: {
    price: 'asc'
  }
}

export type TradeStatGroup = TradeRequest['query']['stats'][number]
export type BareStatFilter = Pick<StatFilter, 'roll' | 'option' | 'disabled' | 'tradeId'>
export type NoUiStatFilter = Pick<StatFilter, 'not' | keyof BareStatFilter>

export interface SearchResult {
  id: string
  result: string[]
  total: number
  inexact?: boolean
}

export interface FetchResult {
  id: string
  item: {
    ilvl?: number
    stackSize?: number
    corrupted?: boolean
    properties?: Array<{
      values: [[string, number]]
      type:
      78 | // Corpse Level (Filled Coffin)
      31 | // Stored Experience (Facetor's Lens)
      30 | // Spawns a Level %0 Monster when Harvested
      6 | // Quality
      5 // Level
    }>
    note?: string
  }
  listing: {
    indexed: string
    price?: {
      amount: number
      currency: string
      type: '~price'
    }
    fee?: number
    account: Account
  }
}

export interface PricingResult {
  id: string
  itemLevel?: string
  stackSize?: number
  corrupted?: boolean
  quality?: string
  level?: string
  storedExperience?: string
  relativeDate: string
  priceAmount: number
  priceCurrency: string
  isMine: boolean
  hasNote: boolean
  hasFee: boolean
  accountName: string
  accountStatus: 'offline' | 'online' | 'afk'
  ign: string
}

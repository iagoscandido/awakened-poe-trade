import { DateTime } from 'luxon'
import { Host } from '@/web/background/IPC'
import { AppConfig } from '@/web/Config'
import { getGameAdapter } from '@/games'
import { Cache } from './Cache'
import { RateLimiter } from './RateLimiter'
import {
  type TradeResponse,
  getTradeEndpoint,
  adjustRateLimits,
  RATE_LIMIT_RULES,
  preventQueueCreation
} from './common'
import type { FetchResult, PricingResult, SearchResult, TradeRequest } from './types'

const cache = new Cache()

/**
 * Converts a raw Trade API `FetchResult` into the normalized `PricingResult` row for UI display.
 * @param result - Raw listing entry returned by the Trade API fetch endpoint.
 * @param accountName - Current user's account name used to flag `isMine`.
 * @returns Normalized pricing row.
 */
export function mapFetchResultToPricing (result: FetchResult, accountName: string): PricingResult {
  const storedExperience = result.item.properties?.find(prop => prop.type === 31)?.values[0][0]
  return {
    id: result.id,
    itemLevel: result.item.properties?.find(prop => prop.type === 78)?.values[0][0] ?? String(result.item.ilvl),
    stackSize: result.item.stackSize,
    corrupted: result.item.corrupted,
    quality: result.item.properties?.find(prop => prop.type === 6)?.values[0][0],
    level: result.item.properties?.find(prop => prop.type === 5)?.values[0][0],
    storedExperience: storedExperience && Math.floor(Number(storedExperience.replaceAll(/\D/g, '')) / 1_000_000).toString(),
    relativeDate: DateTime.fromISO(result.listing.indexed).toRelative({ style: 'short' }) ?? '',
    priceAmount: result.listing.price?.amount ?? 0,
    priceCurrency: result.listing.price?.currency ?? 'no price',
    hasNote: result.item.note != null,
    hasFee: result.listing.fee != null,
    isMine: (result.listing.account.name === accountName),
    ign: result.listing.account.lastCharacterName,
    accountName: result.listing.account.name,
    accountStatus: (result.listing.fee != null)
      ? 'online'
      : result.listing.account.online
        ? (result.listing.account.online.status === 'afk' ? 'afk' : 'online')
        : 'offline'
  } satisfies PricingResult
}

/**
 * Executes a rate-limited, cached Trade API search request and returns matching listing IDs.
 * @param body - Serialized `TradeRequest` payload.
 * @param leagueId - Active league identifier.
 * @returns Search result containing query ID, listing IDs, and total count.
 */
export async function requestTradeResultList (body: TradeRequest, leagueId: string): Promise<SearchResult> {
  let data = cache.get<SearchResult>([body, leagueId])

  if (!data) {
    preventQueueCreation([
      { count: 1, limiters: RATE_LIMIT_RULES.SEARCH },
      { count: 1, limiters: RATE_LIMIT_RULES.FETCH }
    ])

    await RateLimiter.waitMulti(RATE_LIMIT_RULES.SEARCH)

    const searchUrl = getGameAdapter(AppConfig().game).getTradeSearchApiUrl(getTradeEndpoint(), leagueId)

    const response = await Host.proxy(searchUrl, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    })
    adjustRateLimits(RATE_LIMIT_RULES.SEARCH, response.headers)

    const _data = await response.json() as TradeResponse<SearchResult>
    if (_data.error) {
      Host.sendEvent({
        name: 'CLIENT->MAIN::log-entry',
        payload: { message: `error [TradeAPI] ${_data.error.message} | query=${JSON.stringify(body)}` }
      })
      throw new Error(_data.error.message)
    } else {
      data = _data
    }

    cache.set<SearchResult>([body, leagueId], data, Cache.deriveTtl(...RATE_LIMIT_RULES.SEARCH, ...RATE_LIMIT_RULES.FETCH))
  }

  return data
}

/**
 * Fetches detailed listing entries for a batch of Trade API result IDs with caching and rate limiting.
 * @param queryId - Query ID returned by `requestTradeResultList`.
 * @param resultIds - Batch of listing IDs to fetch.
 * @param opts - Options containing the user's account name.
 * @returns Normalized `PricingResult` rows.
 */
export async function requestResults (
  queryId: string,
  resultIds: string[],
  opts: { accountName: string }
): Promise<PricingResult[]> {
  let data = cache.get<FetchResult[]>(resultIds)

  if (!data) {
    await RateLimiter.waitMulti(RATE_LIMIT_RULES.FETCH)

    const fetchUrl = getGameAdapter(AppConfig().game).getTradeFetchApiUrl(getTradeEndpoint(), resultIds, queryId)

    const response = await Host.proxy(fetchUrl)
    adjustRateLimits(RATE_LIMIT_RULES.FETCH, response.headers)

    const _data = await response.json() as TradeResponse<{ result: Array<FetchResult | null> }>
    if (_data.error) {
      throw new Error(_data.error.message)
    } else {
      data = _data.result.filter(res => res != null)
    }

    cache.set<FetchResult[]>(resultIds, data, Cache.deriveTtl(...RATE_LIMIT_RULES.SEARCH, ...RATE_LIMIT_RULES.FETCH))
  }

  return data.map(result => mapFetchResultToPricing(result, opts.accountName))
}

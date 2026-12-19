import { describe, it, expect } from 'vitest'
import { autoCurrency, chaosToStable, displayRounding } from './currency-format'
import { leagueIdToNinjaSlug } from './league-slug'
import { denseInfoToDetailsId, splitJsonBlob } from './poe1-blob-parser'

describe('currency-format', () => {
  it('converts primary currency to divine using exchange rate or fallback', () => {
    expect(chaosToStable(200, 100)).toBe(2)
    expect(chaosToStable(9999, undefined)).toBe(1)
  })

  it('selects chaos or div automatically for single values and ranges', () => {
    expect(autoCurrency(50, 100)).toEqual({ min: 50, max: 50, currency: 'chaos' })
    expect(autoCurrency(100, 100)).toEqual({ min: 1, max: 1, currency: 'div' })
    expect(autoCurrency(250, 100)).toEqual({ min: 2.5, max: 2.5, currency: 'div' })
    expect(autoCurrency([40, 80], 100)).toEqual({ min: 40, max: 80, currency: 'chaos' })
    expect(autoCurrency([50, 150], 100)).toEqual({ min: 0.5, max: 1.5, currency: 'div' })
  })

  it('formats numbers and fractions for compact display', () => {
    expect(displayRounding(0, true)).toBe('0')
    expect(displayRounding(0.5, true)).toBe('1\u200A/\u200A2')
    expect(displayRounding(0.99, true)).toBe('1')
    expect(displayRounding(3.45)).toBe('3\u200A.\u200A5')
    expect(displayRounding(42.7)).toBe('43')
  })
})

describe('leagueIdToNinjaSlug', () => {
  it('normalizes standard, hardcore, and challenge leagues', () => {
    expect(leagueIdToNinjaSlug('Standard')).toBe('standard')
    expect(leagueIdToNinjaSlug('Hardcore')).toBe('hardcore')
    expect(leagueIdToNinjaSlug('Settlers')).toBe('settlers')
    expect(leagueIdToNinjaSlug('Hardcore Settlers')).toBe('settlershc')
  })
})

describe('poe1-blob-parser', () => {
  it('builds normalized poe.ninja detailsId slugs', () => {
    expect(denseInfoToDetailsId({ name: 'Divine Orb' })).toBe('divine-orb')
    expect(denseInfoToDetailsId({ name: 'Cluster Jewel', variant: '8 passives' })).toBe('cluster-jewel-8-passives')
    expect(denseInfoToDetailsId({ name: 'Aegis Aurora!' })).toBe('aegis-aurora')
  })

  it('splits supported sections and ignores unknown types', () => {
    const blob = [
      '{"type":"Currency","lines":[{"name":"Divine Orb","chaos":150}]}',
      '{"type":"UnknownType","lines":[]}',
      '{"type":"UniqueWeapon","lines":[{"name":"Starforge","chaos":20}]}'
    ].join('')

    const entries = splitJsonBlob(blob)
    expect(entries).toHaveLength(2)
    expect(entries[0]).toMatchObject({ ns: 'ITEM', url: 'currency' })
    expect(entries[1]).toMatchObject({ ns: 'UNIQUE', url: 'unique-weapons' })
    expect(splitJsonBlob('no overview marker here')).toEqual([])
  })
})

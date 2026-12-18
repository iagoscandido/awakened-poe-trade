import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { describe, it, expect } from 'vitest'
import { ModifierType } from '@/parser/modifiers'
import type { ParsedItem } from '@/parser/ParsedItem'
import { matchesStatRef } from './filters'
import {
  parsePoe2ElementalDamageLine,
  parsePoe2SectionProps,
  resolvePoe2ModHeaderType
} from './parser'
import {
  formatHourlyVolume,
  normalizePoe2PrimaryValue
} from './prices'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const POE2_DATA_DIR = path.resolve(currentDir, '../../../public/data/poe2/en')

describe('PoE 2 prices helpers', () => {
  it('normalizes primaryValue from divine to exalted via core.rates', () => {
    const core = { primary: 'divine', rates: { exalted: 224.6, chaos: 23.39 } }

    expect(normalizePoe2PrimaryValue(0.00642, core)).toBeCloseTo(1.441932, 6)
    expect(normalizePoe2PrimaryValue(1, core)).toBe(224.6)
    expect(normalizePoe2PrimaryValue(undefined, core)).toBe(0)
  })

  it('returns raw primaryValue when core is already exalted or missing', () => {
    expect(normalizePoe2PrimaryValue(15, { primary: 'exalted' })).toBe(15)
    expect(normalizePoe2PrimaryValue(15, undefined)).toBe(15)
  })

  it('formats hourly volume into div/h, ex/h and liquidity tiers cleanly', () => {
    expect(formatHourlyVolume(500, 250)).toEqual({
      text: '2.0 div/h',
      liquidity: 'high',
      label: 'Alta'
    })
    expect(formatHourlyVolume(3000, 250)).toEqual({
      text: '12 div/h',
      liquidity: 'high',
      label: 'Alta'
    })
    expect(formatHourlyVolume(125, 250)).toEqual({
      text: '125 ex/h',
      liquidity: 'high',
      label: 'Alta'
    })
    expect(formatHourlyVolume(40, 250)).toEqual({
      text: '40 ex/h',
      liquidity: 'medium',
      label: 'Média'
    })
    expect(formatHourlyVolume(0.4, 250)).toEqual({
      text: '< 1 ex/h',
      liquidity: 'low',
      label: 'Baixa'
    })
    expect(formatHourlyVolume(1500, undefined)).toEqual({
      text: '1.5k ex/h',
      liquidity: 'high',
      label: 'Alta'
    })
  })
})

describe('PoE 2 parser helpers', () => {
  it('parses elemental weapon damage lines into average values', () => {
    expect(parsePoe2ElementalDamageLine('Physical Damage: 33-49')).toBeUndefined()
    expect(parsePoe2ElementalDamageLine('Lightning Damage: 3-60 (lightning)')).toBe(31.5)
    expect(parsePoe2ElementalDamageLine('Fire Damage: 10-20 (fire)')).toBe(15)
    expect(parsePoe2ElementalDamageLine('Cold Damage: 5-15 (cold)')).toBe(10)
  })

  it('parses Waystone Tier and Spirit section properties into ParsedItem', () => {
    const item = {} as ParsedItem
    parsePoe2SectionProps([
      'Waystone Tier: 15 (augmented)',
      'Spirit: 60 (augmented)'
    ], item)

    expect(item.waystoneTier).toBe(15)
    expect(item.mapTier).toBe(15)
    expect(item.spirit).toBe(60)
  })

  it('maps PoE 2 modifier header types to ModifierType', () => {
    expect(resolvePoe2ModHeaderType('Enhancement')).toBe(ModifierType.Enchant)
    expect(resolvePoe2ModHeaderType('Enchant Modifier')).toBe(ModifierType.Enchant)
    expect(resolvePoe2ModHeaderType('Corruption Enhancement')).toBe(ModifierType.Implicit)
    expect(resolvePoe2ModHeaderType('Rune Modifier')).toBe(ModifierType.Rune)
    expect(resolvePoe2ModHeaderType('Fractured Modifier')).toBe(ModifierType.Fractured)
    expect(resolvePoe2ModHeaderType('Crafted Modifier')).toBe(ModifierType.Crafted)
    expect(resolvePoe2ModHeaderType('Desecrated Prefix')).toBe(ModifierType.Desecrated)
    expect(resolvePoe2ModHeaderType('Unique Modifier')).toBe(ModifierType.Explicit)
    expect(resolvePoe2ModHeaderType('Vaal Unique Modifier')).toBe(ModifierType.Explicit)
    expect(resolvePoe2ModHeaderType('Unknown Header')).toBeUndefined()
  })
})

describe('PoE 2 filter helpers', () => {
  it('tolerates missing leading plus sign when matching pseudo stat refs', () => {
    expect(matchesStatRef('+#% to Cold Resistance', '#% to Cold Resistance')).toBe(true)
    expect(matchesStatRef('+#% total Elemental Resistance', '#% total Elemental Resistance')).toBe(true)
    expect(matchesStatRef('+# to maximum Life', '+# to maximum Life')).toBe(true)
    expect(matchesStatRef('+# to maximum Life', '# to maximum Mana')).toBe(false)
  })
})

describe('PoE 2 data contracts', () => {
  it('includes Allocates lines for Twisted Amulet in stats.ndjson', () => {
    const statsRaw = fs.readFileSync(path.join(POE2_DATA_DIR, 'stats.ndjson'), 'utf-8')

    expect(statsRaw).toContain('"Allocates Ignore Pain"')
    expect(statsRaw).toContain('"Allocates Spray and Pray"')
  })

  it('covers all PoE 2 modifier headers in client_strings.js', async () => {
    const clientStringsUrl = pathToFileURL(path.join(POE2_DATA_DIR, 'client_strings.js')).href
    const poe2 = (await import(clientStringsUrl)).default as Record<string, string>
    const expectedKeys = [
      'ENCHANT_MODIFIER',
      'CORRUPTED_MODIFIER',
      'CRAFTED_MODIFIER',
      'FRACTURED_MODIFIER',
      'DESECRATED_MODIFIER',
      'VEILED_PREFIX',
      'VEILED_SUFFIX',
      'UNIQUE_MODIFIER',
      'VAAL_UNIQUE_MODIFIER'
    ]

    for (const key of expectedKeys) {
      expect(typeof poe2[key]).toBe('string')
      expect(poe2[key].length).toBeGreaterThan(0)
    }
  })
})

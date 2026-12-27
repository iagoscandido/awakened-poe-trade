import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/assets/data', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/assets/data')>()
  const { default: poe2Strings } = await import('../../public/data/poe2/en/client_strings.js')
  return {
    ...actual,
    CLIENT_STRINGS: poe2Strings,
    ITEM_BY_TRANSLATED: vi.fn()
  }
})

import { ItemCategory, parseClipboard } from '@/parser'
import { parseModInfoLine } from '@/parser/advanced-mod-desc'
import { ITEM_BY_TRANSLATED, type BaseType } from '@/assets/data'

afterEach(() => {
  vi.restoreAllMocks()
  vi.mocked(ITEM_BY_TRANSLATED).mockReset()
})

describe('PoE 2 item parser', () => {
  it('does not treat the Map Tier label as a regular expression when parsing currency', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const diagnostics: string[] = []

    const result = parseClipboard([
      'Item Class: Stackable Currency',
      'Rarity: Currency',
      'Vaal Orb',
      '--------',
      'Stack Size: 1/20'
    ].join('\n'), {
      game: 'poe2',
      onDiagnostic: (_level, message) => diagnostics.push(message)
    })

    expect(result.isErr()).toBe(true)
    if (result.isErr()) {
      expect(result.error).toBe('item.unknown')
    }
    expect(diagnostics.some(message => message.includes('Unexpected error'))).toBe(false)
  })

  it('parses Waystones when PoE 2 has no PoE 1 map completion reward pattern', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const diagnostics: string[] = []
    const waystone: BaseType = {
      name: 'Waystone (Tier 15)',
      refName: 'Waystone (Tier 15)',
      namespace: 'ITEM',
      icon: '',
      craftable: { category: ItemCategory.Map }
    }
    vi.mocked(ITEM_BY_TRANSLATED).mockImplementation((namespace, name) =>
      namespace === 'ITEM' && name === waystone.name ? [waystone] : undefined
    )

    const result = parseClipboard([
      'Item Class: Waystones',
      'Rarity: Rare',
      'Dread Control',
      'Waystone (Tier 15)',
      '--------',
      'Monster Level: 79',
      'Revives Available: 2 (augmented)',
      'Item Rarity: +14% (augmented)',
      'Pack Size: +13% (augmented)',
      'Monster Effectiveness: +13% (augmented)',
      'Waystone Drop Chance: +55% (augmented)',
      '--------',
      'Item Level: 81',
      '--------',
      '{ Prefix Modifier "Frostbitten" (Tier: 1) }',
      'Monsters deal 17(15-19)% of Damage as Extra Cold',
      '{ Suffix Modifier "of Drought" (Tier: 1) }',
      'Players gain 35(35-30)% reduced Flask Charges',
      '--------',
      'Can be used in a Map Device, allowing you to enter a Map.'
    ].join('\n'), {
      game: 'poe2',
      onDiagnostic: (_level, message) => diagnostics.push(message)
    })

    expect(result.isOk()).toBe(true)
    expect(diagnostics.some(message => message.includes('Unexpected error'))).toBe(false)
  })

  it('parses rare modifier descriptions when PoE 2 omits PoE 1 mechanic lists', () => {
    const parsed = parseModInfoLine('{Prefix Modifier "of a harmless test"}')

    expect(parsed.name).toBe('of a harmless test')
    expect(parsed.generation).toBe('prefix')
  })

  it('skips PoE 1-only name patterns while parsing PoE 2 uniques', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const diagnostics: string[] = []

    const result = parseClipboard([
      'Item Class: Belts',
      'Rarity: Unique',
      "Ryslatha's Coil",
      'Ornate Belt'
    ].join('\n'), {
      game: 'poe2',
      allowUnknownUniqueBase: true,
      onDiagnostic: (_level, message) => diagnostics.push(message)
    })

    expect(result.isErr()).toBe(true)
    if (result.isErr()) {
      expect(result.error).toBe('item.unknown')
    }
    expect(diagnostics.some(message => message.includes('Unexpected error'))).toBe(false)
  })
})

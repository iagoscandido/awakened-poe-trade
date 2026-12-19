import { describe, it, expect, vi } from 'vitest'
import { poe1Adapter, poe2Adapter } from '@/games'
import { ItemCategory } from './meta'
import { ModifierType } from './modifiers'
import { ItemInfluence, ItemRarity, type ParsedItem } from './ParsedItem'
import type { IParserState } from './sections/types'
import { itemTextToSections, markupConditionParser, parseNamePlate } from './sections/header'
import { parseCorrupted, parseInfluence, parseSockets, parseStackSize } from './sections/common-props'
import { parseWeapon } from './sections/equipment'
import { calcDisenchantDust } from './sections/derived-values'
import { groupLinesByMod, incrRoll, parseModType } from './advanced-mod-desc'

vi.mock('@/web/Config', () => ({
  AppConfig: () => ({ game: 'poe1', language: 'en', useIntlSite: false }),
  poeWebApi: () => 'www.pathofexile.com'
}))

vi.mock('@/assets/data', () => ({
  CLIENT_STRINGS: {
    ITEM_CLASS: 'Item Class: ',
    RARITY: 'Rarity: ',
    RARITY_NORMAL: 'Normal',
    RARITY_MAGIC: 'Magic',
    RARITY_RARE: 'Rare',
    RARITY_UNIQUE: 'Unique',
    RARITY_CURRENCY: 'Currency',
    RARITY_DIVCARD: 'Divination Card',
    RARITY_GEM: 'Gem',
    RARITY_QUEST: 'Quest',
    CORRUPTED: 'Corrupted',
    TWICE_CORRUPTED: 'Twice Corrupted',
    UNMODIFIABLE: 'Unmodifiable',
    SOCKETS: 'Sockets: ',
    STACK_SIZE: 'Stack Size: ',
    INFLUENCE_SHAPER: 'Shaper Item',
    INFLUENCE_ELDER: 'Elder Item',
    INFLUENCE_CRUSADER: 'Crusader Item',
    INFLUENCE_HUNTER: 'Hunter Item',
    INFLUENCE_REDEEMER: 'Redeemer Item',
    INFLUENCE_WARLORD: 'Warlord Item',
    CRIT_CHANCE: 'Critical Strike Chance: ',
    ATTACK_SPEED: 'Attacks per Second: ',
    PHYSICAL_DAMAGE: 'Physical Damage: ',
    ELEMENTAL_DAMAGE: 'Elemental Damage: ',
    QUALITY: 'Quality: ',
    MEMORY_STRANDS: 'Memory Strands: '
  },
  ITEM_BY_REF: () => undefined,
  ITEM_BY_TRANSLATED: () => undefined,
  STAT_BY_MATCH_STR: () => undefined,
  STAT_BY_MATCH_STR_V2: () => undefined,
  StatBetter: { NegativeRoll: -1, NotComparable: 0, PositiveRoll: 1 }
}))

vi.mock('./calc-q20', () => ({
  calcPropPercentile: () => 50,
  QUALITY_STATS: {
    ARMOUR: { flat: [], incr: [] },
    EVASION: { flat: [], incr: [] },
    ENERGY_SHIELD: { flat: [], incr: [] },
    WARD: { flat: [], incr: [] }
  }
}))

describe('parser header helpers', () => {
  it('splits clipboard text into sections and strips ZWSP characters', () => {
    const raw = 'Item Class: Rings\r\nRarity: Rare\r\n\u200bMy Ring\r\n--------\r\nItem Level: 85\r\n--------\r\n'
    expect(itemTextToSections(raw)).toEqual([
      ['Item Class: Rings', 'Rarity: Rare', 'My Ring'],
      ['Item Level: 85']
    ])
  })

  it('evaluates inline markup keeping only the first if branch', () => {
    expect(markupConditionParser('<<set:MS>><if:MS>{Alpha}<else>{Beta} Ring')).toBe('Alpha Ring')
  })

  it('parses nameplate header into IParserState', () => {
    const res = parseNamePlate([
      'Item Class: Body Armours',
      'Rarity: Unique',
      'Tabula Rasa',
      'Simple Robe'
    ], poe1Adapter)

    expect(res.isOk()).toBe(true)
    if (res.isOk()) {
      expect(res.value.rarity).toBe(ItemRarity.Unique)
      expect(res.value.name).toBe('Tabula Rasa')
      expect(res.value.baseType).toBe('Simple Robe')
      expect(res.value.adapter).toBe(poe1Adapter)
    }
  })
})

describe('parser common properties', () => {
  it('parses sockets, links, stack size, corruption, and influences', () => {
    const item = {
      rarity: ItemRarity.Normal,
      category: ItemCategory.Currency,
      influences: []
    } as unknown as ParsedItem

    expect(parseSockets(['Sockets: W-R-G-B-W-R '], item)).toBe('SECTION_PARSED')
    expect(item.sockets).toEqual({ white: 2, linked: 6 })

    expect(parseStackSize(['Stack Size: 1,234/40'], item)).toBe('SECTION_PARSED')
    expect(item.stackSize).toEqual({ value: 1234, max: 40 })

    expect(parseCorrupted(['Twice Corrupted'], item)).toBe('SECTION_PARSED')
    expect(item.isCorrupted).toEqual({ twice: true })

    expect(parseInfluence(['Shaper Item', 'Elder Item'], item)).toBe('SECTION_PARSED')
    expect(item.influences).toEqual([ItemInfluence.Shaper, ItemInfluence.Elder])
  })
})

describe('parser equipment adapter isolation', () => {
  it('parses PoE 2 separate elemental lines only when using poe2Adapter', () => {
    const poe1Item = { adapter: poe1Adapter } as unknown as IParserState
    expect(parseWeapon(['Fire Damage: 10-20 (fire)'], poe1Item)).toBe('SECTION_SKIPPED')
    expect(poe1Item.weaponELEMENTAL).toBeUndefined()

    const poe2Item = { adapter: poe2Adapter } as unknown as IParserState
    expect(parseWeapon(['Fire Damage: 10-20 (fire)', 'Cold Damage: 5-15 (cold)'], poe2Item)).toBe('SECTION_PARSED')
    expect(poe2Item.weaponELEMENTAL).toBe(25)
  })
})

describe('parser derived values and advanced-mod-desc helpers', () => {
  it('calculates disenchant dust with influence and quality bonuses', () => {
    const item = {
      info: { unique: { disenchantValue: 10 } },
      influences: [ItemInfluence.Shaper],
      quality: 20,
      isCorrupted: false,
      itemLevel: 46,
      newMods: []
    } as unknown as ParsedItem

    calcDisenchantDust(item)
    // factors = 1 + (50 + 40)/100 = 1.9; base = 5 * 50 = 250; 10 * 250 * 1.9 = 4750
    expect(item.dustEquivalent).toBe(4750)
  })

  it('groups advanced mod lines, strips suffix tags, and increments rolls', () => {
    const grouped = Array.from(groupLinesByMod([
      '{ Prefix Modifier "Strong" (Tier: 1) }',
      '+50 to Strength',
      '{ Suffix Modifier "of Ice" (Tier: 2) }',
      '+30% to Cold Resistance'
    ]))
    expect(grouped).toHaveLength(2)
    expect(grouped[0].statLines).toEqual(['+50 to Strength'])
    expect(grouped[1].statLines).toEqual(['+30% to Cold Resistance'])

    expect(parseModType(['+10% to Fire Resistance (implicit)'])).toEqual({
      modType: ModifierType.Implicit,
      lines: ['+10% to Fire Resistance']
    })

    expect(incrRoll(100, 20, 0)).toBe(120)
  })
})

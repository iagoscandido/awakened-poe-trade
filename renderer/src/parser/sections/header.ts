import { err, ok } from 'neverthrow'
import { CLIENT_STRINGS as _$ } from '@/assets/data'
import type { IGameAdapter } from '@/games'
import { magicBasetype } from '../magic-name'
import { ItemCategory } from '../meta'
import { ItemRarity } from '../ParsedItem'
import type { IParserState, SectionParseResult } from './types'

/**
 * Splits raw Path of Exile clipboard text into non-empty `--------`-delimited sections,
 * stripping zero-width gem icon markers.
 * @param text - Raw clipboard text.
 * @returns Ordered list of tooltip sections (each an array of lines).
 */
export function itemTextToSections (text: string): string[][] {
  const ZWSP = '\u200b' // gem icons representation in copied text
  text = text.replaceAll(ZWSP, '')

  const lines = text.split(/\r?\n/)
  if (lines[lines.length - 1] === '') {
    lines.pop()
  }

  const sections: string[][] = [[]]
  lines.reduce((section, line) => {
    if (line !== '--------') {
      section.push(line)
      return section
    } else {
      const section: string[] = []
      sections.push(section)
      return section
    }
  }, sections[0])
  return sections.filter(section => section.length)
}

/**
 * Evaluates inline GGG localization markup (`<<set:...>>`, `<if:...>{...}`) keeping
 * the first conditional branch.
 * @param text - Raw tooltip header line.
 * @returns Plain localized display text.
 */
export function markupConditionParser (text: string): string {
  // ignores state set by <<set:__>>
  // always evaluates first condition to true <if:__>{...}
  // full markup: https://gist.github.com/SnosMe/151549b532df8ea08025a76ae2920ca4
  text = text.replace(/<<set:.+?>>/g, '')
  text = text.replace(/<(if:.+?|elif:.+?|else)>{(.+?)}/g, (_, type: string, body: string) => {
    return type.startsWith('if:')
      ? body
      : ''
  })

  return text
}

/**
 * Parses the first tooltip section (item class, rarity, name, and optional base type)
 * into an initial mutable `IParserState`.
 * @param section - Header section lines.
 * @param adapter - Active game adapter attached to parser state.
 * @returns Initialized `IParserState` or `item.parse_error`.
 */
export function parseNamePlate (section: string[], adapter: IGameAdapter) {
  let line = section.shift()
  if (!line?.startsWith(_$.ITEM_CLASS)) {
    return err('item.parse_error')
  }

  line = section.shift()
  let rarityText: string | undefined
  if (line?.startsWith(_$.RARITY)) {
    rarityText = line.slice(_$.RARITY.length)
    line = section.shift()
  }

  let name: string
  if (line != null) {
    name = markupConditionParser(line)
  } else {
    return err('item.parse_error')
  }

  line = section.shift()
  const baseType = line && markupConditionParser(line)

  const item: IParserState = {
    rarity: undefined,
    category: undefined,
    name,
    baseType,
    isUnidentified: false,
    newMods: [],
    statsByType: [],
    unknownModifiers: [],
    influences: [],
    info: undefined!,
    infoVariants: undefined!,
    rawText: undefined!,
    adapter
  }

  switch (rarityText) {
    case _$.RARITY_CURRENCY:
      item.category = ItemCategory.Currency; break
    case _$.RARITY_DIVCARD:
      item.category = ItemCategory.DivinationCard; break
    case _$.RARITY_GEM:
      item.category = ItemCategory.Gem; break
    case _$.RARITY_NORMAL:
    case _$.RARITY_QUEST:
      item.rarity = ItemRarity.Normal; break
    case _$.RARITY_MAGIC:
      item.rarity = ItemRarity.Magic; break
    case _$.RARITY_RARE:
      item.rarity = ItemRarity.Rare; break
    case _$.RARITY_UNIQUE:
      item.rarity = ItemRarity.Unique; break
  }

  return ok(item)
}

export function normalizeName (item: IParserState): void {
  if (item.rarity === ItemRarity.Magic) {
    const baseType = magicBasetype(item.name)
    if (baseType) {
      item.name = baseType
    }
  }

  if (item.category === ItemCategory.MetamorphSample) {
    if (_$.METAMORPH_BRAIN.test(item.name)) {
      item.name = 'Metamorph Brain'
    } else if (_$.METAMORPH_EYE.test(item.name)) {
      item.name = 'Metamorph Eye'
    } else if (_$.METAMORPH_LUNG.test(item.name)) {
      item.name = 'Metamorph Lung'
    } else if (_$.METAMORPH_HEART.test(item.name)) {
      item.name = 'Metamorph Heart'
    } else if (_$.METAMORPH_LIVER.test(item.name)) {
      item.name = 'Metamorph Liver'
    }
  }
}

export function parseSuperior (item: IParserState): void {
  if (
    (item.rarity === ItemRarity.Normal) ||
    (item.rarity === ItemRarity.Magic && item.isUnidentified) ||
    (item.rarity === ItemRarity.Rare && item.isUnidentified) ||
    (item.rarity === ItemRarity.Unique && item.isUnidentified)
  ) {
    if (_$.ITEM_SUPERIOR.test(item.name)) {
      item.name = _$.ITEM_SUPERIOR.exec(item.name)![1]
    }
  }
}

export function parseFoulborn (item: IParserState): void {
  if (item.rarity !== ItemRarity.Unique || item.isUnidentified) return

  if (_$.FOULBORN_NAME.test(item.name)) {
    item.name = _$.FOULBORN_NAME.exec(item.name)![1]
    item.isFoulborn = true
  }
}

export function parseVestigial (item: IParserState): void {
  if (item.rarity !== ItemRarity.Unique || !item.baseType) return

  if (_$.VESTIGIAL_NAME.test(item.baseType)) {
    item.baseType = _$.VESTIGIAL_NAME.exec(item.baseType)![1]
    item.isVestigial = true
  }
}

export function parseSynthesised (section: string[], item: IParserState): SectionParseResult {
  if (section.length === 1) {
    if (section[0] === _$.SECTION_SYNTHESISED) {
      item.isSynthesised = true
      if (item.baseType) {
        item.baseType = _$.ITEM_SYNTHESISED.exec(item.baseType)![1]
      } else {
        item.name = _$.ITEM_SYNTHESISED.exec(item.name)![1]
      }
      return 'SECTION_PARSED'
    }
  }

  return 'SECTION_SKIPPED'
}

export function parseCategoryByHelpText (section: string[], item: IParserState): SectionParseResult {
  if (section[0] === _$.BEAST_HELP) {
    item.category = ItemCategory.CapturedBeast
    return 'SECTION_PARSED'
  } else if (section[0] === _$.METAMORPH_HELP) {
    item.category = ItemCategory.MetamorphSample
    return 'SECTION_PARSED'
  } else if (section[0] === _$.VOIDSTONE_HELP) {
    item.category = ItemCategory.Voidstone
    return 'SECTION_PARSED'
  } else if (section[0] === _$.VISCERA_HELP) {
    item.name = 'Viscera'
    return 'SECTION_PARSED'
  }

  return 'SECTION_SKIPPED'
}

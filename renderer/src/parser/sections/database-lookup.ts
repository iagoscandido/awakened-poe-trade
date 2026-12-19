import { err } from 'neverthrow'
import { ITEM_BY_REF, ITEM_BY_TRANSLATED, type BaseType } from '@/assets/data'
import { ItemCategory } from '../meta'
import { ModifierType } from '../modifiers'
import { ItemRarity, type ParsedItem } from '../ParsedItem'
import type { IParserState } from './types'

export function findInDatabase (item: IParserState) {
  let info: BaseType[] | undefined
  if (item.category === ItemCategory.DivinationCard) {
    info = ITEM_BY_TRANSLATED('DIVINATION_CARD', item.name)
  } else if (item.category === ItemCategory.CapturedBeast) {
    info = ITEM_BY_TRANSLATED('CAPTURED_BEAST', item.baseType ?? item.name)
  } else if (item.category === ItemCategory.Gem) {
    info = ITEM_BY_TRANSLATED('GEM', item.name)
  } else if (item.category === ItemCategory.MetamorphSample) {
    info = ITEM_BY_TRANSLATED('ITEM', item.name)
  } else if (item.category === ItemCategory.Voidstone) {
    info = ITEM_BY_REF('ITEM', 'Charged Compass')
  } else if (item.rarity === ItemRarity.Unique && !item.isUnidentified) {
    info = ITEM_BY_TRANSLATED('UNIQUE', item.name)
  } else {
    info = ITEM_BY_TRANSLATED('ITEM', item.baseType ?? item.name)
  }
  if (!info?.length) {
    return err('item.unknown')
  }
  if (info[0].unique) {
    const baseTypes = ITEM_BY_TRANSLATED('ITEM', item.baseType!)
    if (!baseTypes?.length) return err('item.unknown')

    const baseTypeRef = baseTypes[0].refName
    info = info.filter(info => info.unique!.base === baseTypeRef)
  }
  item.infoVariants = info
  // choose 1st variant, correct one will be picked at the end of parsing
  item.info = info[0]
  // same for every variant
  if (!item.category) {
    if (item.info.craftable) {
      item.category = item.info.craftable.category
    } else if (item.info.unique) {
      item.category = ITEM_BY_REF('ITEM',
        item.info.unique.base)![0].craftable!.category
    }
  }
}

export function pickCorrectVariant (item: IParserState): void {
  item.info = selectVariant(item.infoVariants, item) ?? item.infoVariants[0]
  if (item.info.unique) {
    const baseVariants = ITEM_BY_REF('ITEM', item.info.unique.base)!
    item.uniqueBase = selectVariant(baseVariants, item) ?? baseVariants[0]
  }
}

function selectVariant (variants: BaseType[], item: ParsedItem): BaseType | undefined {
  if (variants.length <= 1) return variants[0]

  for (const variant of variants) {
    const cond = variant.disc!

    if (cond.propAR && !item.armourAR) continue
    if (cond.propEV && !item.armourEV) continue
    if (cond.propES && !item.armourES) continue

    if (cond.mapTier) {
      if (!item.mapTier) continue
      if (cond.mapTier === 'W' && !(item.mapTier <= 5)) continue
      if (cond.mapTier === 'Y' && !(item.mapTier >= 6 && item.mapTier <= 10)) continue
      if (cond.mapTier === 'R' && !(item.mapTier >= 11)) continue
    }

    if (cond.hasImplicit && !item.statsByType.some(calc =>
      calc.type === ModifierType.Implicit &&
      calc.stat.ref === cond.hasImplicit!.ref)
    ) continue

    if (cond.hasExplicit && !item.statsByType.some(calc =>
      calc.type === ModifierType.Explicit &&
      calc.stat.ref === cond.hasExplicit!.ref)
    ) continue

    if (cond.sectionText && !item.rawText.includes(cond.sectionText)) continue

    return variant
  }

  // it may happen that we don't find correct variant
  // i.e. corrupted implicit on Two-Stone Ring
}

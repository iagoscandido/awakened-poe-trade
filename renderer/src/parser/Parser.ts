import { Result, err } from 'neverthrow'
import { CLIENT_STRINGS as _$, type BaseType } from '@/assets/data'
import { getGameAdapter, type IGameAdapter } from '@/games'
import { AppConfig } from '@/web/Config'
import { Host } from '@/web/background/IPC'
import type { ParsedItem } from './ParsedItem'
import type { ParserFn, IParserState, SectionParseResult, VirtualParserFn } from './sections/types'
import {
  itemTextToSections,
  normalizeName,
  parseCategoryByHelpText,
  parseFoulborn,
  parseNamePlate,
  parseSuperior,
  parseSynthesised,
  parseVestigial
} from './sections/header'
import { findInDatabase, pickCorrectVariant } from './sections/database-lookup'
import {
  parseCorrupted,
  parseEldritchItem,
  parseFoil,
  parseFractured,
  parseInfluence,
  parseItemLevel,
  parseMirrored,
  parseSockets,
  parseSplit,
  parseStackSize,
  parseTalismanTier,
  parseUnidentified
} from './sections/common-props'
import { parseAccessory, parseArmour, parseFlask, parseTincture, parseWeapon } from './sections/equipment'
import { parseFacetorsLens, parseGem, parseImbuedGem, parseVaalGem } from './sections/gems'
import { parseAreaLevel, parseChart, parseLogbookArea, parseMap, parseMapTier } from './sections/maps-areas'
import {
  parseAtzoatlRooms,
  parseFilledCoffin,
  parseHeistBlueprint,
  parseHeistContract,
  parseMercenary,
  parseMercenaryGems,
  parseMirroredTablet,
  parseScryingOrb,
  parseSentinelCharge,
  parseViscera
} from './sections/league-mechanics'
import { augmentModifiers, parseModifiers, transformToLegacyModifiers } from './sections/modifiers-section'
import { calcBasePercentile, calcDisenchantDust } from './sections/derived-values'

function parseGameProps (section: string[], item: IParserState): SectionParseResult {
  item.adapter.parseSectionProps(section, item)
  return 'SECTION_SKIPPED'
}

const parsers: Array<ParserFn | { virtual: VirtualParserFn }> = [
  parseUnidentified,
  { virtual: parseSuperior },
  { virtual: parseFoulborn },
  { virtual: parseVestigial },
  parseSynthesised,
  parseCategoryByHelpText,
  { virtual: parseMapTier },
  { virtual: normalizeName },
  { virtual: findInDatabase },
  // -----------
  parseItemLevel,
  parseTalismanTier,
  parseGem,
  parseVaalGem,
  parseArmour,
  parseWeapon,
  parseAccessory,
  parseFlask,
  parseTincture,
  parseStackSize,
  parseCorrupted,
  parseImbuedGem,
  parseFoil,
  parseInfluence,
  parseMap,
  parseGameProps,
  parseSockets,
  parseHeistContract,
  parseHeistBlueprint,
  parseChart,
  parseAreaLevel,
  parseAtzoatlRooms,
  parseMirroredTablet,
  parseFilledCoffin,
  parseMirrored,
  parseSplit,
  parseSentinelCharge,
  parseFacetorsLens,
  parseScryingOrb,
  parseMercenary,
  parseViscera,
  parseLogbookArea,
  parseLogbookArea,
  parseLogbookArea,
  parseMercenaryGems,
  parseMercenaryGems,
  parseMercenaryGems,
  parseMercenaryGems,
  parseMercenaryGems,
  parseMercenaryGems,
  parseModifiers, // enchant
  parseModifiers, // scourge
  parseModifiers, // implicit
  parseModifiers, // explicit
  { virtual: augmentModifiers },
  { virtual: transformToLegacyModifiers },
  { virtual: parseFractured },
  { virtual: pickCorrectVariant },
  { virtual: calcDisenchantDust },
  { virtual: calcBasePercentile }
]

/**
 * Parses Path of Exile clipboard text into a frozen `ParsedItem`, routing
 * game-specific rules through the active `IGameAdapter`.
 * @param clipboard - Raw copied item text.
 * @param adapter - Optional game adapter override (defaults to active `AppConfig().game`).
 * @returns `Ok(ParsedItem)` or `Err(i18nErrorKey)`.
 */
export function parseClipboard (
  clipboard: string,
  adapter: IGameAdapter = getGameAdapter(AppConfig().game)
): Result<ParsedItem, string> {
  try {
    let sections = itemTextToSections(clipboard)

    if (sections[0][2] === _$.CANNOT_USE_ITEM) {
      sections[0].pop() // remove CANNOT_USE_ITEM line
      sections[1].unshift(...sections[0]) // prepend item class & rarity into second section
      sections.shift() // remove first section where CANNOT_USE_ITEM line was
    }
    const parsed = parseNamePlate(sections[0], adapter)
    if (!parsed.isOk()) return parsed

    sections.shift()
    parsed.value.rawText = clipboard

    // each section can be parsed at most by one parser
    for (const parser of parsers) {
      if (typeof parser === 'object') {
        const error = parser.virtual(parsed.value)
        if (error) return error
        continue
      }

      for (const section of sections) {
        // workaround upstream bug
        parseEldritchItem(section)

        const result = parser(section, parsed.value)
        if (result === 'SECTION_PARSED') {
          sections = sections.filter(s => s !== section)
          break
        } else if (result === 'PARSER_SKIPPED') {
          break
        }
      }
    }
    return Object.freeze(parsed)
  } catch (e) {
    console.log(e)
    const errText = (e instanceof Error) ? (e.stack ?? e.message) : String(e)
    Host.sendEvent({
      name: 'CLIENT->MAIN::log-entry',
      payload: { message: `error [Parser] ${errText}` }
    })
    return err('item.parse_error')
  }
}

export function makeIdentifiedUnique (uniqueInfo: BaseType, unidentified: ParsedItem): ParsedItem {
  const newItem: ParsedItem = {
    ...unidentified,
    info: uniqueInfo,
    uniqueBase: unidentified.info
  }

  calcDisenchantDust(newItem)

  return Object.freeze(newItem)
}

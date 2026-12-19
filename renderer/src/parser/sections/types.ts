import type { Result } from 'neverthrow'
import type { BaseType } from '@/assets/data'
import type { IGameAdapter } from '@/games'
import type { ParsedItem } from '../ParsedItem'

export const VALUE_AUGMENTED = ' (augmented)'

export type SectionParseResult =
  | 'SECTION_PARSED'
  | 'SECTION_SKIPPED'
  | 'PARSER_SKIPPED'

/**
 * Mutable working state threaded through the ordered clipboard parser pipeline.
 */
export interface IParserState extends ParsedItem {
  name: string
  baseType: string | undefined
  infoVariants: BaseType[]
  adapter: IGameAdapter
}

export type ParserFn = (section: string[], item: IParserState) => SectionParseResult
export type VirtualParserFn = (item: IParserState) => Result<never, string> | void

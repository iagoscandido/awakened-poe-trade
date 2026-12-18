import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, it, expect } from 'vitest'
import { parsePoe2SectionProps } from '@/games/poe2/parser'
import type { ParsedItem } from './ParsedItem'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const POE2_DATA_DIR = path.resolve(currentDir, '../../public/data/poe2/en')

/**
 * Loads an NDJSON file from disk into an array of parsed JSON objects.
 * @param filePath - Absolute path to the NDJSON file.
 * @returns Parsed records.
 */
function loadNdjson (filePath: string): Array<Record<string, unknown>> {
  const raw = fs.readFileSync(filePath, 'utf-8').trim()
  return raw.split('\n').map(line => JSON.parse(line) as Record<string, unknown>)
}

const FIXTURE_EXALTED_ORB = [
  'Item Class: Stackable Currency',
  'Rarity: Currency',
  'Exalted Orb',
  '--------',
  'Stack Size: 10/20',
  '--------',
  'Augments a Rare item with a new random modifier'
].join('\n')

const FIXTURE_WAYSTONE = [
  'Item Class: Waystones',
  'Rarity: Rare',
  'Blighted Path',
  'Waystone (Tier 15)',
  '--------',
  'Waystone Tier: 15',
  '--------',
  'Item Level: 79'
].join('\n')

describe('PoE 2 data and clipboard fixtures', () => {
  it('loads valid English items.ndjson, stats.ndjson and client_strings.js', () => {
    const items = loadNdjson(path.join(POE2_DATA_DIR, 'items.ndjson'))
    const stats = loadNdjson(path.join(POE2_DATA_DIR, 'stats.ndjson'))
    const clientStrings = fs.readFileSync(path.join(POE2_DATA_DIR, 'client_strings.js'), 'utf-8')

    expect(items.length).toBeGreaterThan(500)
    expect(stats.length).toBeGreaterThan(500)
    expect(clientStrings).toContain('export default')

    const exalted = items.find(i => i.refName === 'Exalted Orb')
    expect(exalted).toBeDefined()
  })

  it('splits PoE 2 clipboard fixtures and parses Waystone Tier with production parser', () => {
    const items = loadNdjson(path.join(POE2_DATA_DIR, 'items.ndjson'))
    const byRef = new Set(items.map(i => i.refName))

    const exaltedSections = FIXTURE_EXALTED_ORB.split('\n--------\n').map(s => s.split('\n'))
    expect(exaltedSections).toHaveLength(3)
    expect(exaltedSections[0][2]).toBe('Exalted Orb')
    expect(byRef.has('Exalted Orb')).toBe(true)

    const waystoneSections = FIXTURE_WAYSTONE.split('\n--------\n').map(s => s.split('\n'))
    expect(waystoneSections).toHaveLength(3)
    expect(waystoneSections[0][3]).toBe('Waystone (Tier 15)')

    const parsedWaystone = {} as ParsedItem
    parsePoe2SectionProps(waystoneSections[1], parsedWaystone)
    expect(parsedWaystone.waystoneTier).toBe(15)
    expect(parsedWaystone.mapTier).toBe(15)
  })
})

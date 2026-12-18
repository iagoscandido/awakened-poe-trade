import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const POE2_DATA_DIR = path.resolve(__dirname, '../../public/data/poe2/en')

/**
 * Loads an NDJSON file from disk into an array of parsed JSON objects.
 * @param {string} filePath - Absolute path to the NDJSON file.
 * @returns {Array<Record<string, unknown>>} Parsed records.
 */
function loadNdjson (filePath) {
  const raw = fs.readFileSync(filePath, 'utf-8').trim()
  return raw.split('\n').map(line => JSON.parse(line))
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

test('PoE 2 English data files exist and contain valid records', () => {
  const items = loadNdjson(path.join(POE2_DATA_DIR, 'items.ndjson'))
  const stats = loadNdjson(path.join(POE2_DATA_DIR, 'stats.ndjson'))
  const clientStrings = fs.readFileSync(path.join(POE2_DATA_DIR, 'client_strings.js'), 'utf-8')

  assert.ok(items.length > 500, `Expected >500 PoE 2 items, got ${items.length}`)
  assert.ok(stats.length > 500, `Expected >500 PoE 2 stats, got ${stats.length}`)
  assert.ok(clientStrings.includes('export default'), 'client_strings.js must have default export')

  const exalted = items.find(i => i.refName === 'Exalted Orb')
  assert.ok(exalted, 'Exalted Orb must exist in PoE 2 items.ndjson')
})

test('PoE 2 clipboard fixtures split into expected sections and match items.ndjson', () => {
  const items = loadNdjson(path.join(POE2_DATA_DIR, 'items.ndjson'))
  const byRef = new Set(items.map(i => i.refName))

  const exaltedSections = FIXTURE_EXALTED_ORB.split('\n--------\n').map(s => s.split('\n'))
  assert.strictEqual(exaltedSections.length, 3)
  assert.strictEqual(exaltedSections[0][2], 'Exalted Orb')
  assert.ok(byRef.has('Exalted Orb'))

  const waystoneSections = FIXTURE_WAYSTONE.split('\n--------\n').map(s => s.split('\n'))
  assert.strictEqual(waystoneSections.length, 3)
  assert.strictEqual(waystoneSections[0][3], 'Waystone (Tier 15)')
  assert.ok(waystoneSections[1][0].startsWith('Waystone Tier: '))
})

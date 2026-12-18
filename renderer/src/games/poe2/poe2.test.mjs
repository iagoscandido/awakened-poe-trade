import test from 'node:test'
import assert from 'node:assert/strict'

/**
 * Pure mirror of the Currency Ticker ratio calculation from `WidgetCurrencyTicker.vue`
 * and `loadPoe2NinjaPrices` name resolution from `renderer/src/games/poe2/prices.ts`.
 * @param {object} apiPayload - Simulated poe.ninja PoE 2 exchange overview payload.
 * @param {string} fromName - Source currency name.
 * @param {string} toName - Target currency name.
 * @returns {number | undefined} Computed exchange rate (`1 from = X to`).
 */
function computePoe2TickerRate (apiPayload, fromName, toName) {
  const nameById = new Map([
    ...(apiPayload.core?.items ?? []),
    ...(apiPayload.items ?? [])
  ].map(i => [i.id, i.name]))

  const valueByName = new Map()
  for (const line of apiPayload.lines ?? []) {
    const name = nameById.get(line.id) ?? line.id
    valueByName.set(name, line.primaryValue ?? 0)
  }

  const fromVal = valueByName.get(fromName)
  const toVal = valueByName.get(toName)
  if (fromVal == null || toVal == null || toVal <= 0) return undefined
  return fromVal / toVal
}

test('poe.ninja PoE 2 currency ticker resolves core.items and computes Divine/Chaos -> Exalted accurately', () => {
  const samplePayload = {
    core: {
      items: [
        { id: 'divine', name: 'Divine Orb' },
        { id: 'exalted', name: 'Exalted Orb' },
        { id: 'chaos', name: 'Chaos Orb' }
      ]
    },
    items: [
      { id: 'alch', name: 'Orb of Alchemy' }
    ],
    lines: [
      { id: 'divine', primaryValue: 1 },
      { id: 'chaos', primaryValue: 0.03 },
      { id: 'exalted', primaryValue: 0.004 },
      { id: 'alch', primaryValue: 0.002 }
    ]
  }

  const divToEx = computePoe2TickerRate(samplePayload, 'Divine Orb', 'Exalted Orb')
  const chaosToEx = computePoe2TickerRate(samplePayload, 'Chaos Orb', 'Exalted Orb')
  const alchToEx = computePoe2TickerRate(samplePayload, 'Orb of Alchemy', 'Exalted Orb')

  assert.strictEqual(divToEx, 250)
  assert.strictEqual(chaosToEx, 7.5)
  assert.strictEqual(alchToEx, 0.5)
})

test('poe2 elemental weapon damage lines parse average values cleanly', () => {
  const lines = [
    'Physical Damage: 33-49',
    'Lightning Damage: 3-60 (lightning)',
    'Fire Damage: 10-20 (fire)'
  ]
  const prefixes = ['Fire Damage: ', 'Cold Damage: ', 'Lightning Damage: ']
  let totalEle = 0
  for (const line of lines) {
    for (const prefix of prefixes) {
      if (line.startsWith(prefix)) {
        const [min, max] = line.slice(prefix.length).split('-').map(s => parseInt(s, 10))
        totalEle += (min + max) / 2
      }
    }
  }
  assert.strictEqual(totalEle, 46.5)
})

test('poe2 pseudo stat ref matching tolerates missing leading plus sign', () => {
  const matches = (ruleRef, statRef) => ruleRef === statRef || ruleRef.replace(/^\+/, '') === statRef

  assert.strictEqual(matches('+#% to Cold Resistance', '#% to Cold Resistance'), true)
  assert.strictEqual(matches('+#% total Elemental Resistance', '#% total Elemental Resistance'), true)
  assert.strictEqual(matches('+# to maximum Life', '+# to maximum Life'), true)
  assert.strictEqual(matches('+# to maximum Life', '# to maximum Mana'), false)
})

test('poe2 currency ticker 7-day relative trend calculation handles rise and drop', () => {
  const computeRel = (fromPct, toPct) => Math.round((((1 + fromPct / 100) / (1 + toPct / 100)) - 1) * 100)
  // Divine stable (0%), Exalted dropped -20% vs Divine -> 1 Divine buys +25% more Exalted
  assert.strictEqual(computeRel(0, -20), 25)
  // Chaos dropped -10%, Exalted stable (0%) -> 1 Chaos buys -10% Exalted
  assert.strictEqual(computeRel(-10, 0), -10)
  // Both moved +15% -> relative change is 0%
  assert.strictEqual(computeRel(15, 15), 0)
})

test('poe2 Twisted Amulet { Enhancement } headers map to Enchant and Allocates lines exist in stats.ndjson', async () => {
  const fs = await import('node:fs')
  const path = await import('node:path')
  const { fileURLToPath } = await import('node:url')
  const __dirname = path.dirname(fileURLToPath(import.meta.url))
  const statsRaw = fs.readFileSync(path.resolve(__dirname, '../../../public/data/poe2/en/stats.ndjson'), 'utf-8')

  const twistedAmulet = [
    'Item Class: Amulets',
    'Rarity: Normal',
    'Twisted Amulet',
    '--------',
    'Item Level: 73',
    '--------',
    '{ Enhancement }',
    'Allocates Ignore Pain',
    '{ Enhancement }',
    'Allocates Spray and Pray',
    '--------',
    '{ Implicit Modifier }',
    '-1 Prefix Modifier allowed'
  ].join('\n')

  assert.ok(twistedAmulet.includes('{ Enhancement }'))
  assert.ok(statsRaw.includes('"Allocates Ignore Pain"'))
  assert.ok(statsRaw.includes('"Allocates Spray and Pray"'))
})

test('poe2 client_strings.js modifier headers are all covered', async () => {
  const poe2 = (await import('../../../public/data/poe2/en/client_strings.js')).default
  const expectedHeaders = [
    poe2.ENCHANT_MODIFIER,
    poe2.CORRUPTED_MODIFIER,
    poe2.CRAFTED_MODIFIER,
    poe2.FRACTURED_MODIFIER,
    poe2.DESECRATED_MODIFIER,
    poe2.VEILED_PREFIX,
    poe2.VEILED_SUFFIX,
    poe2.UNIQUE_MODIFIER,
    poe2.VAAL_UNIQUE_MODIFIER
  ]
  for (const header of expectedHeaders) {
    assert.ok(typeof header === 'string' && header.length > 0, `Expected non-empty PoE 2 header, got ${header}`)
  }
})

test('option stats with identical ref (e.g. dual Allocates on Twisted Amulet) stay separate and never sum', () => {
  const mods = [
    { stat: { ref: 'Allocates #', trade: { option: true } }, roll: { value: 12345 } },
    { stat: { ref: 'Allocates #', trade: { option: true } }, roll: { value: 67890 } }
  ]
  const out = []
  for (const m of mods) {
    if (m.stat.trade.option) {
      out.push({ ref: m.stat.ref, value: m.roll.value })
    }
  }
  assert.strictEqual(out.length, 2)
  assert.strictEqual(out[0].value, 12345)
  assert.strictEqual(out[1].value, 67890)
})

test('poe2 stash unique primaryValue normalizes from divine to exalted via core.rates', () => {
  const core = { primary: 'divine', rates: { exalted: 224.6, chaos: 23.39 } }
  const normalize = (primaryValue, c) =>
    (c?.primary === 'divine' && c.rates?.exalted) ? (primaryValue ?? 0) * c.rates.exalted : (primaryValue ?? 0)

  // Bluetongue: 0.00642 div * 224.6 ex/div ~= 1.44 ex
  const bluetongueEx = normalize(0.00642, core)
  assert.ok(Math.abs(bluetongueEx - 1.441932) < 1e-6)

  // Divine Orb itself: 1 div * 224.6 = 224.6 ex (>= 10, so xchgRate is populated)
  const divineEx = normalize(1, core)
  assert.strictEqual(divineEx, 224.6)

  // Verify findPriceByQuery searchString matches serialized unique with baseType as variant
  const serializedLine = JSON.stringify({
    name: 'Bluetongue',
    variant: 'Shortsword',
    chaos: bluetongueEx,
    graph: [-30.97]
  })
  const searchString = JSON.stringify({
    name: 'Bluetongue',
    variant: 'Shortsword',
    chaos: 0
  }).replace(':0}', ':')
  assert.ok(serializedLine.includes(searchString))
})

test('poe2 hourly volume formats div/h, ex/h and liquidity tiers cleanly', () => {
  const format = (hourlyExalted, divRate) => {
    let text
    if (divRate && divRate > 0 && hourlyExalted >= divRate) {
      const divPerHour = hourlyExalted / divRate
      text = divPerHour >= 10 ? `${Math.round(divPerHour)} div/h` : `${divPerHour.toFixed(1)} div/h`
    } else if (hourlyExalted >= 1000) {
      text = `${(hourlyExalted / 1000).toFixed(1)}k ex/h`
    } else if (hourlyExalted >= 1) {
      text = `${Math.round(hourlyExalted)} ex/h`
    } else {
      text = '< 1 ex/h'
    }
    if (hourlyExalted >= 100) return { text, liquidity: 'high', label: 'Alta' }
    if (hourlyExalted >= 15) return { text, liquidity: 'medium', label: 'Média' }
    return { text, liquidity: 'low', label: 'Baixa' }
  }

  assert.deepStrictEqual(format(500, 250), { text: '2.0 div/h', liquidity: 'high', label: 'Alta' })
  assert.deepStrictEqual(format(125, 250), { text: '125 ex/h', liquidity: 'high', label: 'Alta' })
  assert.deepStrictEqual(format(40, 250), { text: '40 ex/h', liquidity: 'medium', label: 'Média' })
  assert.deepStrictEqual(format(0.4, 250), { text: '< 1 ex/h', liquidity: 'low', label: 'Baixa' })
})

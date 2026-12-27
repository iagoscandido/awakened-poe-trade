// @ts-check

import fnv1a from '@sindresorhus/fnv1a'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_ROOTS = [
  path.join(__dirname, '../../public/data'),
  path.join(__dirname, '../../public/data/poe2')
]
const LANGUAGES = ['en', 'ru', 'cmn-Hant', 'ko']

export function makeIndexFiles () {
  for (const dataRoot of DATA_ROOTS) {
    for (const lang of LANGUAGES) {
      makeIndexFilesForDirectory(path.join(dataRoot, lang))
    }
  }
}

/** @param {string} directory */
function makeIndexFilesForDirectory (directory) {
  const statsByRef = []
  const matchers = []
  const statsNdjson = fs.readFileSync(path.join(directory, 'stats.ndjson'), { encoding: 'utf-8' })
  let start = 0
  while (start !== statsNdjson.length) {
    const end = statsNdjson.indexOf('\n', start)
    /** @type {import('./data/interfaces').StatOrGroup} */
    const statOrGroup = JSON.parse(statsNdjson.slice(start, end))
    const stats = ('stats' in statOrGroup) ? statOrGroup.stats : [statOrGroup]
    for (const stat of stats) {
      statsByRef.push({ start, hash: Number(fnv1a(stat.ref, { size: 32 })) })
      for (const matcher of stat.matchers) {
        const matchString = matcher.advanced ?? matcher.string
        matchers.push({ start, hash: Number(fnv1a(matchString, { size: 32 })) })
      }
    }
    start = end + 1
  }
  writeIndex(path.join(directory, 'stats-ref.index.bin'), statsByRef, 'hash')
  writeIndex(path.join(directory, 'stats-matcher.index.bin'), matchers, 'hash')

  const itemsNdjson = fs.readFileSync(path.join(directory, 'items.ndjson'), { encoding: 'utf-8' })
  const startsByName = new Map()
  start = 0
  while (start !== itemsNdjson.length) {
    const end = itemsNdjson.indexOf('\n', start)
    /** @type {import('./data/interfaces').BaseType} */
    const item = JSON.parse(itemsNdjson.slice(start, end))
    const key = `${item.namespace}::${item.refName}`
    if (!startsByName.has(key)) {
      startsByName.set(key, {
        hashName: Number(fnv1a(`${item.namespace}::${item.name}`, { size: 32 })),
        hashRefName: Number(fnv1a(`${item.namespace}::${item.refName}`, { size: 32 })),
        start
      })
    }
    start = end + 1
  }
  const itemIndex = Array.from(startsByName.values())
  writeIndex(path.join(directory, 'items-name.index.bin'), itemIndex, 'hashName')
  writeIndex(path.join(directory, 'items-ref.index.bin'), itemIndex, 'hashRefName')
}

/**
 * @template {string} K
 * @param {string} file
 * @param {Array<{start: number} & Record<K, number>>} rows
 * @param {K} key
 */
function writeIndex (file, rows, key) {
  rows.sort((a, b) => a[key] - b[key])
  const index = new Uint32Array(rows.length * 2)
  for (let i = 0; i < rows.length; i += 1) {
    index[i * 2] = rows[i][key]
    index[i * 2 + 1] = rows[i].start
  }
  fs.writeFileSync(file, index)
}

if (fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  makeIndexFiles()
}

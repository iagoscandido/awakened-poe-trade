import { describe, it, expect } from 'vitest'
import { ceilToBracket, floorToBracket } from './brackets'

describe('item-filters brackets', () => {
  it('floors values onto ascending bracket thresholds', () => {
    const brackets = [1, 50, 68, 75, 84]
    expect(floorToBracket(0, brackets)).toBe(1)
    expect(floorToBracket(49, brackets)).toBe(1)
    expect(floorToBracket(68, brackets)).toBe(68)
    expect(floorToBracket(80, brackets)).toBe(75)
    expect(floorToBracket(90, brackets)).toBe(84)
  })

  it('ceils values onto descending bracket thresholds', () => {
    const brackets = [100, 74, 67, 49]
    expect(ceilToBracket(100, brackets)).toBe(100)
    expect(ceilToBracket(75, brackets)).toBe(100)
    expect(ceilToBracket(68, brackets)).toBe(74)
    expect(ceilToBracket(50, brackets)).toBe(67)
    expect(ceilToBracket(10, brackets)).toBe(49)
  })
})

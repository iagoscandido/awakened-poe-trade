import { describe, expect, it } from 'vitest'
import { toScreenArea } from '@/web/overlay/screen-area'

describe('overlay tracked area', () => {
  it('translates the rendered panel bounds into screen coordinates', () => {
    expect(toScreenArea(
      { x: 120, y: 80 },
      { left: 40.5, top: 12, width: 460, height: 312 }
    )).toEqual({
      x: 160.5,
      y: 92,
      width: 460,
      height: 312
    })
  })
})

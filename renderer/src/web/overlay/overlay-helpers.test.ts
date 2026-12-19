import { describe, it, expect } from 'vitest'
import { sliceLastLines } from './slice-lines'
import {
  computeActionsPosition,
  computeMoverPosition,
  computeWidgetPosition,
  resolveShownHandles
} from './widget-geometry'

describe('sliceLastLines', () => {
  it('returns the full string when fewer lines exist and slices trailing lines otherwise', () => {
    expect(sliceLastLines('a\nb', 5)).toBe('a\nb')
    expect(sliceLastLines('1\n2\n3\n4\n5\n', 3)).toBe('3\n4\n5\n')
    expect(sliceLastLines('1\n2\n3\n4', 2)).toBe('3\n4')
  })
})

describe('widget-geometry', () => {
  it('computes mover and widget CSS positioning across anchor alignments', () => {
    expect(computeMoverPosition({ pos: 'tl', x: 10, y: 20 }, 5)).toEqual({
      'top': 'max(0%, min(calc(20% - (1rem/2)), calc(100% - 1rem)))',
      'left': 'max(0%, min(calc(10% - (1rem/2)), calc(100% - 1rem)))',
      'z-index': 5
    })

    expect(computeWidgetPosition({ pos: 'tl', x: 10, y: 20 }, 3)).toEqual({
      'top': '20%',
      'left': '10%',
      'max-width': '90%',
      'max-height': '80%',
      'transform': undefined,
      'z-index': 3
    })

    expect(computeWidgetPosition({ pos: 'cc', x: 40, y: 30 }, 'exclusive')).toEqual({
      'top': '30%',
      'left': '40%',
      'max-width': '80%',
      'max-height': '60%',
      'transform': 'translate(-50%, -50%)',
      'z-index': undefined
    })
  })

  it('computes quadrant-aware action bar edges', () => {
    expect(computeActionsPosition({ pos: 'tl', x: 20, y: 20 })).toEqual({ top: '0', left: '100%' })
    expect(computeActionsPosition({ pos: 'tr', x: 80, y: 20 })).toEqual({ top: '0', right: '100%' })
    expect(computeActionsPosition({ pos: 'br', x: 80, y: 80 })).toEqual({ bottom: '0', right: '100%' })
    expect(computeActionsPosition({ pos: 'bl', x: 20, y: 80 })).toEqual({ bottom: '0', left: '100%' })
  })

  it('resolves shown handles for presets and custom arrays', () => {
    expect(resolveShownHandles(undefined)).toEqual(['tl', 'tc', 'tr', 'cr', 'br', 'bc', 'bl', 'cl', 'cc'])
    expect(resolveShownHandles('center')).toEqual(['cc'])
    expect(resolveShownHandles('corners')).toEqual(['tl', 'tr', 'br', 'bl'])
    expect(resolveShownHandles('top-bottom')).toEqual(['tl', 'tc', 'tr', 'br', 'bc', 'bl'])
    expect(resolveShownHandles(['tl', 'br'])).toEqual(['tl', 'br'])
    expect(resolveShownHandles('unknown')).toEqual([])
  })
})

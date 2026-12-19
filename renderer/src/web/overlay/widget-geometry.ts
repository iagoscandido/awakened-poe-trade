import type { Anchor, Widget } from './interfaces'

/**
 * Computes inline CSS positioning for a widget's drag-anchor handle.
 * @param anchor - Anchor coordinates and corner alignment.
 * @param wmZorder - Optional numeric z-order.
 * @returns CSS style record for the mover handle.
 */
export function computeMoverPosition (anchor: Anchor, wmZorder: Widget['wmZorder']) {
  return {
    'top': `max(0%, min(calc(${anchor.y}% - (1rem/2)), calc(100% - 1rem)))`,
    'left': `max(0%, min(calc(${anchor.x}% - (1rem/2)), calc(100% - 1rem)))`,
    'z-index': (typeof wmZorder === 'number') ? wmZorder : undefined
  }
}

/**
 * Computes inline CSS positioning, transform, and viewport-clamped max dimensions
 * for an anchored overlay widget.
 * @param anchor - Anchor coordinates and alignment key (`tl`, `tc`, `tr`, `cl`, `cc`, `cr`, `bl`, `bc`, `br`).
 * @param wmZorder - Optional numeric z-order.
 * @returns CSS style record for the widget container.
 */
export function computeWidgetPosition (anchor: Anchor, wmZorder: Widget['wmZorder']) {
  let translate: string | undefined
  let max = { w: 100, h: 100 }
  if (anchor.pos === 'tl') {
    translate = undefined
    max = { w: 100 - anchor.x, h: 100 - anchor.y }
  } else if (anchor.pos === 'tc') {
    translate = 'translate(-50%, 0%)'
    max = { w: 2 * Math.min(100 - anchor.x, anchor.x), h: 100 - anchor.y }
  } else if (anchor.pos === 'tr') {
    translate = 'translate(-100%, 0%)'
    max = { w: anchor.x, h: 100 - anchor.y }
  } else if (anchor.pos === 'cr') {
    translate = 'translate(-100%, -50%)'
    max = { w: anchor.x, h: 2 * Math.min(100 - anchor.y, anchor.y) }
  } else if (anchor.pos === 'br') {
    translate = 'translate(-100%, -100%)'
    max = { w: anchor.x, h: anchor.y }
  } else if (anchor.pos === 'bc') {
    translate = 'translate(-50%, -100%)'
    max = { w: 2 * Math.min(100 - anchor.x, anchor.x), h: anchor.y }
  } else if (anchor.pos === 'bl') {
    translate = 'translate(0%, -100%)'
    max = { w: 100 - anchor.x, h: anchor.y }
  } else if (anchor.pos === 'cl') {
    translate = 'translate(0%, -50%)'
    max = { w: 100 - anchor.x, h: 2 * Math.min(100 - anchor.y, anchor.y) }
  } else if (anchor.pos === 'cc') {
    translate = 'translate(-50%, -50%)'
    max = { w: 2 * Math.min(100 - anchor.x, anchor.x), h: 2 * Math.min(100 - anchor.y, anchor.y) }
  }

  return {
    'top': `${anchor.y}%`,
    'left': `${anchor.x}%`,
    'max-width': `${max.w}%`,
    'max-height': `${max.h}%`,
    'transform': translate,
    'z-index': (typeof wmZorder === 'number') ? wmZorder : undefined
  }
}

/**
 * Computes the quadrant-aware position for a widget's floating action bar.
 * @param anchor - Anchor coordinates.
 * @returns CSS edge positioning for the action bar.
 */
export function computeActionsPosition (anchor: Anchor) {
  if (anchor.x <= 50 && anchor.y <= 50) {
    return { top: '0', left: '100%' }
  }
  if (anchor.x >= 50 && anchor.y <= 50) {
    return { top: '0', right: '100%' }
  }
  if (anchor.x >= 50 && anchor.y >= 50) {
    return { bottom: '0', right: '100%' }
  }
  if (anchor.x <= 50 && anchor.y >= 50) {
    return { bottom: '0', left: '100%' }
  }
}

/**
 * Resolves the list of valid anchor-handle keys for a widget's `moveHandles` prop.
 * @param moveHandles - Named preset or explicit list of handle codes.
 * @returns Allowed handle position keys.
 */
export function resolveShownHandles (moveHandles: string | string[] | undefined): string[] {
  if (Array.isArray(moveHandles)) {
    return moveHandles
  }
  if (!moveHandles) {
    return ['tl', 'tc', 'tr', 'cr', 'br', 'bc', 'bl', 'cl', 'cc']
  }
  if (moveHandles === 'center') {
    return ['cc']
  }
  if (moveHandles === 'corners') {
    return ['tl', 'tr', 'br', 'bl']
  }
  if (moveHandles === 'top-bottom') {
    return ['tl', 'tc', 'tr', 'br', 'bc', 'bl']
  }
  return []
}

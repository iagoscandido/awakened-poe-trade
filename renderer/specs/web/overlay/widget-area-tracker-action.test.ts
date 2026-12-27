import { describe, expect, it } from 'vitest'
import { getWidgetAreaTrackerAction } from '../../../../main/src/windowing/widget-area-tracker-action'

describe('widget area tracker mouse movement', () => {
  it('activates the overlay when the cursor enters its area beyond the auto-hide threshold', () => {
    expect(getWidgetAreaTrackerAction({
      pointerInsideArea: true,
      overlayInteractable: false,
      modifierMatchesHoldKey: false,
      distance: 330,
      closeThreshold: 40
    })).toBe('activate-overlay')
  })

  it('still auto-hides after the cursor moves beyond the threshold outside the overlay area', () => {
    expect(getWidgetAreaTrackerAction({
      pointerInsideArea: false,
      overlayInteractable: false,
      modifierMatchesHoldKey: false,
      distance: 330,
      closeThreshold: 40
    })).toBe('hide-widget')
  })
})

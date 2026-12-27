import { describe, expect, it } from 'vitest'
import type { Widget } from '@/web/overlay/widgets'
import { computeWidgetVisibility } from '@/web/overlay/widget-visibility'

describe('overlay widget visibility', () => {
  it('keeps a requested exclusive price check visible while the overlay is not interactable', () => {
    const priceCheckWidget: Widget = {
      wmId: 6,
      wmType: 'price-check',
      wmTitle: '',
      wmWants: 'show',
      wmZorder: 'exclusive',
      wmFlags: ['hide-on-blur', 'menu::skip']
    }

    expect(computeWidgetVisibility([priceCheckWidget], false, false)).toEqual([
      { wmId: 6, isVisible: true }
    ])
  })
})

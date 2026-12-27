import type { Widget } from './widgets'

export function computeWidgetVisibility (
  widgets: Widget[],
  active: boolean,
  hideUI: boolean
) {
  let showExclusive = widgets
    .find(widget => widget.wmZorder === 'exclusive' && widget.wmWants === 'show')
  if (!active && showExclusive && showExclusive.wmFlags.includes('invisible-on-blur')) {
    showExclusive = undefined
  }

  return widgets.map(widget => ({
    wmId: widget.wmId,
    isVisible:
      hideUI ? (active && widget.wmWants === 'show' && widget.wmFlags.includes('ignore-ui-visibility'))
        : !active && widget.wmFlags.includes('invisible-on-blur') ? false
            : showExclusive ? widget === showExclusive
              : widget.wmWants === 'show'
  }))
}

import { Rectangle, Point, screen } from 'electron'
import { uIOhook, UiohookMouseEvent } from 'uiohook-napi'
import type { OverlayWindow } from './OverlayWindow'
import type { ServerEvents } from '../server'
import type { Logger } from '../RemoteLogger'
import { getWidgetAreaTrackerAction } from './widget-area-tracker-action'

export class WidgetAreaTracker {
  private holdKey!: string
  private from!: Point
  private area!: Rectangle
  private closeThreshold!: number
  private lastMouseState: string | undefined

  constructor (
    private server: ServerEvents,
    private overlay: OverlayWindow,
    private logger: Logger
  ) {
    this.server.onEventAnyClient('OVERLAY->MAIN::track-area', (opts) => {
      this.holdKey = opts.holdKey
      if (process.platform === 'win32') {
        this.closeThreshold = opts.closeThreshold * opts.dpr
        this.from = screen.dipToScreenPoint(opts.from)
        // NOTE: bug in electron accepting only integers
        this.area = screen.dipToScreenRect(null, {
          x: Math.round(opts.area.x),
          y: Math.round(opts.area.y),
          width: Math.round(opts.area.width),
          height: Math.round(opts.area.height)
        })
      } else {
        this.closeThreshold = opts.closeThreshold
        this.from = opts.from
        this.area = opts.area
      }

      this.lastMouseState = undefined
      this.logger.write(`info [Overlay] Cursor tracking armed ${JSON.stringify({
        holdKey: this.holdKey,
        areaWidth: Math.round(this.area.width),
        areaHeight: Math.round(this.area.height),
        closeThreshold: Math.round(this.closeThreshold)
      })}`)
      this.removeListeners()
      uIOhook.addListener('mousemove', this.handleMouseMove)
      uIOhook.addListener('mousedown', this.handleMouseDown)
    })
  }

  removeListeners () {
    uIOhook.removeListener('mousemove', this.handleMouseMove)
    uIOhook.removeListener('mousedown', this.handleMouseDown)
  }

  private readonly handleMouseMove = (e: UiohookMouseEvent) => {
    const modifier = e.ctrlKey ? 'Ctrl' : (e.altKey ? 'Alt' : undefined)
    const distance = Math.hypot(e.x - this.from.x, e.y - this.from.y)
    const pointerInsideArea = isPointInsideRect(e, this.area)
    const overlayInteractable = this.overlay.isInteractable
    const modifierMatchesHoldKey = modifier === this.holdKey
    const action = getWidgetAreaTrackerAction({
      pointerInsideArea,
      overlayInteractable,
      modifierMatchesHoldKey,
      distance,
      closeThreshold: this.closeThreshold
    })
    const mouseState = JSON.stringify({
      pointerInsideArea,
      overlayInteractable,
      modifierMatchesHoldKey,
      action,
      ...(action === 'hide-widget' && {
        distance: Math.round(distance),
        threshold: Math.round(this.closeThreshold)
      })
    })
    if (mouseState !== this.lastMouseState) {
      this.logger.write(`info [Overlay] Cursor interaction state ${mouseState}`)
      this.lastMouseState = mouseState
    }

    if (action === 'activate-overlay') {
      this.overlay.assertOverlayActive()
    } else if (action === 'hide-widget') {
      this.server.sendEventTo('broadcast', {
        name: 'MAIN->OVERLAY::hide-exclusive-widget',
        payload: undefined
      })
      this.removeListeners()
    } else if (action === 'deactivate-overlay') {
      this.removeListeners()
      this.overlay.assertGameActive()
    }
  }

  private readonly handleMouseDown = (e: UiohookMouseEvent) => {
    if (isPointInsideRect(e, this.area)) {
      this.logger.write('info [Overlay] Mouse click inside tracked widget area')
      this.removeListeners()
      this.overlay.assertOverlayActive()
    }
  }
}

function isPointInsideRect (point: Point, rect: Rectangle) {
  return (
    point.x > rect.x &&
    point.x < rect.x + rect.width &&
    point.y > rect.y &&
    point.y < rect.y + rect.height
  )
}

export type WidgetAreaTrackerAction =
  | 'activate-overlay'
  | 'hide-widget'
  | 'deactivate-overlay'
  | 'none'

interface WidgetAreaTrackerState {
  pointerInsideArea: boolean
  overlayInteractable: boolean
  modifierMatchesHoldKey: boolean
  distance: number
  closeThreshold: number
}

export function getWidgetAreaTrackerAction (
  state: WidgetAreaTrackerState
): WidgetAreaTrackerAction {
  if (state.pointerInsideArea) return 'activate-overlay'
  if (
    !state.overlayInteractable &&
    !state.modifierMatchesHoldKey &&
    state.distance > state.closeThreshold
  ) return 'hide-widget'
  if (state.overlayInteractable) return 'deactivate-overlay'
  return 'none'
}

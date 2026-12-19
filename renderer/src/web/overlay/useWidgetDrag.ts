import { ref } from 'vue'
import type { Anchor } from './interfaces'

/**
 * Manages hold-to-remove confirmation state with a 1-second timer.
 * @param remove - Callback invoked once the timer completes.
 * @returns Timer control handlers and active removing flag.
 */
export function useRemovable (remove: () => void) {
  const isRemoving = ref(false)
  let tmid: ReturnType<typeof setTimeout> | null = null

  function startRemoveTimer (): void {
    isRemoving.value = true
    tmid = setTimeout(remove, 1000)
  }

  function cancelRemoveTimer (): void {
    isRemoving.value = false
    if (tmid !== null) {
      clearTimeout(tmid)
      tmid = null
    }
  }

  return { startRemoveTimer, cancelRemoveTimer, isRemoving }
}

/**
 * Updates a widget's anchor coordinates from a pointer event clamped to `[0, 100]%`.
 * @param anchor - Mutable widget anchor object.
 * @param e - Mouse event providing viewport coordinates.
 */
export function updateAnchorPosition (anchor: Anchor, e: MouseEvent): void {
  anchor.x = Math.min(Math.max(e.clientX / window.innerWidth, 0), 1) * 100
  anchor.y = Math.min(Math.max(e.clientY / window.innerHeight, 0), 1) * 100
}

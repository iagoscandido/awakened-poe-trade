import { vi } from 'vitest'

/**
 * Global Vitest setup for the renderer Node test environment.
 * Mocks browser-only charting libraries that access `window` at module load time
 * when pulled in transitively by renderer modules.
 */
vi.mock('apexcharts', () => ({ default: {} }))
vi.mock('vue3-apexcharts', () => ({ default: {} }))
